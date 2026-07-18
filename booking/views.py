import os
import uuid
from django.shortcuts import render, redirect, get_object_or_404
from django.http import JsonResponse, Http404
from django.db import IntegrityError, transaction
from django.db.models import Q
from .models import TimeSlot, Booking
from square import Square
from square.environment import SquareEnvironment
import datetime
from django.conf import settings



square_client = Square(
    token=os.environ.get("SQUARE_ACCESS_TOKEN"),
    environment=SquareEnvironment.SANDBOX
)


def static_page(request, page_name='index.html'):
    """
    Fallback view that renders the static HTML pages from the original site.
    This enables you to browse your entire site locally under 'runserver'.
    """
    if not page_name:
        page_name = 'index.html'
    if not page_name.endswith('.html'):
        page_name += '.html'
    
    # Render the requested file as a template
    try:
        return render(request, page_name)
    except Exception:
        raise Http404("Page not found")

def booking_view(request):
    """
    Renders the booking page (Page 1) with calendar container,
    slots list container, and player count picker.
    """
    return render(request, 'booking.html')

def get_available_slots(request):
    """
    JSON API endpoint that queries both recurring and date-specific time slots for a given date.
    Returns: JSON array containing all slots sorted by time with availability status flags.
    """
    date_str = request.GET.get('date')
    if not date_str:
        return JsonResponse({'error': 'Date parameter is required'}, status=400)
    
    try:
        selected_date = datetime.datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        return JsonResponse({'error': 'Invalid date format. Use YYYY-MM-DD'}, status=400)
    
    # Get all slots: recurring slots (specific_date is null) OR slots for this specific date
    slots = TimeSlot.objects.filter(
        Q(specific_date__isnull=True) | Q(specific_date=selected_date)
    )
    
    # Get confirmed bookings for this date
    confirmed_bookings = Booking.objects.filter(date=selected_date, booking_status='Confirmed')
    booked_slot_ids = set(confirmed_bookings.values_list('time_slot_id', flat=True))
    
    # Check availability for each slot and format output
    slots_list = []
    for slot in slots:
        is_available = slot.is_active and (slot.id not in booked_slot_ids)
        slots_list.append({
            'id': slot.id,
            'time': slot.time,
            'available': is_available
        })
        
    # Helper to sort slot times chronologically (e.g. 4:00 PM, 10:00 PM)
    def parse_time_str(t_str):
        try:
            return datetime.datetime.strptime(t_str.strip(), "%I:%M %p").time()
        except ValueError:
            try:
                return datetime.datetime.strptime(t_str.strip(), "%H:%M").time()
            except ValueError:
                return datetime.time(23, 59)
                
    slots_list.sort(key=lambda s: parse_time_str(s['time']))
            
    return JsonResponse({'slots': slots_list})

def checkout_view(request):
    """
    Handles Page 2 of the booking process (customer information and payment details).
    GET: Validates availability of selected slot before rendering checkout form.
    POST: Processes dummy payment, validates fields, and creates Booking.
    """
    if request.method == 'POST':
        # Retrieve form data
        first_name = request.POST.get('first_name', '').strip()
        last_name = request.POST.get('last_name', '').strip()
        email = request.POST.get('email', '').strip()
        phone = request.POST.get('phone', '').strip()
        
        square_token = request.POST.get('square_token', '').strip()
        
        card_name = request.POST.get('card_name', '').strip()
        card_number = request.POST.get('card_number', '').strip()
        expiry_date = request.POST.get('expiry_date', '').strip()
        cvv = request.POST.get('cvv', '').strip()
        
        date_str = request.POST.get('date', '').strip()
        slot_id_str = request.POST.get('slot_id', '').strip()
        players_str = request.POST.get('players', '').strip()
        
        errors = []
        
        # Validate Customer and Payment Details
        if not first_name:
            errors.append("First Name is required.")
        if not last_name:
            errors.append("Last Name is required.")
        if not email:
            errors.append("Email is required.")
        if not phone:
            errors.append("Phone Number is required.")
        if not square_token:
            errors.append("Payment information is missing.")
        if not card_name:
            errors.append("Name on Card is required.")
        if not card_number:
            errors.append("Card Number is required.")
        if not expiry_date:
            errors.append("Expiry Date is required.")
        if not cvv:
            errors.append("CVV is required.")
            
        try:
            selected_date = datetime.datetime.strptime(date_str, "%Y-%m-%d").date()
            slot_id = int(slot_id_str)
            num_players = int(players_str)
        except (ValueError, TypeError):
            return redirect('/booking?error=invalid_parameters')
            
        time_slot = get_object_or_404(TimeSlot, id=slot_id)
        
        # If input validation errors found
        if errors:
            context = {
                'errors': errors,
                'first_name': first_name,
                'last_name': last_name,
                'email': email,
                'phone': phone,
                'card_name': card_name,
                'date': date_str,
                'slot_id': slot_id,
                'players': num_players,
                'slot_time': time_slot.time,
                'SQUARE_APPLICATION_ID': settings.SQUARE_APPLICATION_ID,
                'SQUARE_LOCATION_ID': settings.SQUARE_LOCATION_ID,
            }
            return render(request, 'checkout.html', context)
            
        # Enforce double-booking prevention with concurrency safety
        try:
            with transaction.atomic():
                # Re-verify that the slot is not booked
                already_booked = Booking.objects.filter(
                    date=selected_date, 
                    time_slot=time_slot, 
                    booking_status='Confirmed'
                ).exists()
                
                if already_booked:
                    context = {
                        'errors': ["This time slot is no longer available. Please select another slot."],
                        'date': date_str,
                        'slot_id': slot_id,
                        'players': num_players,
                        'slot_time': time_slot.time,
                        'SQUARE_APPLICATION_ID': settings.SQUARE_APPLICATION_ID,
                        'SQUARE_LOCATION_ID': settings.SQUARE_LOCATION_ID,
                    }
                    return render(request, 'checkout.html', context)
                
                # Save the new booking record
                booking = Booking.objects.create(
                    first_name=first_name,
                    last_name=last_name,
                    email=email,
                    phone=phone,
                    date=selected_date,
                    time_slot=time_slot,
                    num_players=num_players,
                    payment_status='Unpaid',
                    booking_status='Pending'
                )
                
            # Redirect to booking confirmation screen
          
            
        except IntegrityError:
            # Database unique constraint prevented double booking
            context = {
                'errors': ["This time slot is no longer available. Please select another slot."],
                'date': date_str,
                'slot_id': slot_id,
                'players': num_players,
                'slot_time': time_slot.time,
                'SQUARE_APPLICATION_ID': settings.SQUARE_APPLICATION_ID,
                'SQUARE_LOCATION_ID': settings.SQUARE_LOCATION_ID,
            }
            return render(request, 'checkout.html', context)
        
        price_per_player = 2500  # $25.00 represented as 2500 cents
        total_amount_cents = price_per_player * num_players

        payment_body = {
            "source_id": square_token,
            "idempotency_key": f"booking-{booking.id}-{uuid.uuid4()}",
            "amount_money": {
                "amount": total_amount_cents,
                "currency": "CAD"
            },
            "note": f"Booking ID #{booking.id} - {num_players} players"
        }

        payment_result = square_client.payments.create(payment_body)

        if payment_result.payment:
            booking.square_payment_id = payment_result.payment.id
            booking.payment_status = 'Paid'
            booking.booking_status = 'Confirmed'
            booking.save()
            # Redirect to booking confirmation screen
            return redirect(f'/booking-confirmed?booking_id={booking.id}')
        
        else:
            booking.delete()
            payment_errors = [error.detail for error in payment_result.errors]
            context = {
                'errors': payment_errors,
                'first_name': first_name,
                'last_name': last_name,
                'email': email,
                'phone': phone,
                'date': date_str,
                'slot_id': slot_id,
                'players': num_players,
                'slot_time': time_slot.time,
                'SQUARE_APPLICATION_ID': settings.SQUARE_APPLICATION_ID,
                'SQUARE_LOCATION_ID': settings.SQUARE_LOCATION_ID,
            }
            return render(request, 'checkout.html', context)
            
            
    else:
        # GET request: Validate params and display form
        date_str = request.GET.get('date')
        slot_id_str = request.GET.get('slot_id')
        players_str = request.GET.get('players')
        
        if not date_str or not slot_id_str or not players_str:
            return redirect('/booking?error=missing_parameters')
            
        try:
            selected_date = datetime.datetime.strptime(date_str, "%Y-%m-%d").date()
            slot_id = int(slot_id_str)
            num_players = int(players_str)
        except ValueError:
            return redirect('/booking?error=invalid_parameters')
            
        # Check if slot exists and is active
        time_slot = get_object_or_404(TimeSlot, id=slot_id, is_active=True)
        
        # Check if slot is already booked
        already_booked = Booking.objects.filter(
            date=selected_date, 
            time_slot=time_slot, 
            booking_status='Confirmed'
        ).exists()
        
        if already_booked:
            return redirect('/booking?error=slot_unavailable')
            
        context = {
            'date': date_str,
            'slot_id': slot_id,
            'players': num_players,
            'slot_time': time_slot.time,
            'SQUARE_APPLICATION_ID': settings.SQUARE_APPLICATION_ID,
            'SQUARE_LOCATION_ID': settings.SQUARE_LOCATION_ID,
        }
        return render(request, 'checkout.html', context)

def booking_confirmed_view(request):
    """
    Renders the confirmation receipt screen displaying details of the saved booking.
    """
    booking_id = request.GET.get('booking_id')
    if not booking_id:
        raise Http404("Booking not found")
        
    booking = get_object_or_404(Booking, id=booking_id)
    return render(request, 'booking-confirmed.html', {'booking': booking})
