from django.db import models

class TimeSlot(models.Model):
    time = models.CharField(max_length=20)
    is_active = models.BooleanField(default=True)
    specific_date = models.DateField(null=True, blank=True)

    def __str__(self):
        if self.specific_date:
            return f"{self.time} (On {self.specific_date})"
        return f"{self.time} (Recurring)"

class Booking(models.Model):
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    date = models.DateField()
    time_slot = models.ForeignKey(TimeSlot, on_delete=models.CASCADE)
    num_players = models.IntegerField()
    payment_status = models.CharField(max_length=20, default="Paid")
    booking_status = models.CharField(
        max_length=20,
        choices=[('Confirmed', 'Confirmed'), ('Cancelled', 'Cancelled')],
        default='Confirmed'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    square_payment_id = models.CharField(
    max_length=100,
    blank=True,
    null=True
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['date', 'time_slot'],
                condition=models.Q(booking_status='Confirmed'),
                name='unique_confirmed_booking_per_slot'
            )
        ]

    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.date} {self.time_slot.time} ({self.booking_status})"
