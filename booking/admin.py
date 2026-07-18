from django.contrib import admin
from .models import TimeSlot, Booking

class TimeSlotAdmin(admin.ModelAdmin):
    list_display = ('time', 'specific_date', 'is_active')
    list_filter = ('is_active', 'specific_date')
    search_fields = ('time',)

class BookingAdmin(admin.ModelAdmin):
    list_display = ('first_name', 'last_name', 'email', 'phone', 'date', 'time_slot', 'num_players', 'payment_status', 'booking_status', 'created_at')
    list_filter = ('date', 'booking_status', 'time_slot')
    search_fields = ('first_name', 'last_name', 'email', 'phone')

admin.site.register(TimeSlot, TimeSlotAdmin)
admin.site.register(Booking, BookingAdmin)
