from django.db import migrations

def populate_time_slots(apps, schema_editor):
    TimeSlot = apps.get_model('booking', 'TimeSlot')
    default_slots = [
        "4:00 PM",
        "5:00 PM",
        "6:00 PM",
        "7:00 PM",
        "8:00 PM",
        "9:00 PM",
        "10:00 PM",
    ]
    for slot_time in default_slots:
        TimeSlot.objects.get_or_create(time=slot_time, is_active=True)

class Migration(migrations.Migration):

    dependencies = [
        ('booking', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(populate_time_slots),
    ]
