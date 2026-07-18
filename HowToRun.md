# How to Run and Test the Booking System

This guide provides step-by-step instructions on running the GamersBox booking system locally.

---

## 1. Prerequisites

- **Python 3.12+** must be installed on your machine.
- Command shell (PowerShell or Command Prompt).

---

## 2. Running the Server

Follow these shell commands to start the local web server:

1. **Open your Terminal** and navigate to the project directory:
   ```powershell
   cd "C:\Users\Kenil Patel\Downloads\AntiGrav\Gaming theme"
   ```
2. **Activate the Virtual Environment:**
   * **On Windows PowerShell:**
     ```powershell
     .venv\Scripts\Activate.ps1
     ```
   * **On Windows CMD:**
     ```cmd
     .venv\Scripts\activate.bat
     ```
3. **Verify/Apply Database Migrations:**
   Ensure database tables are fully generated and default slots are loaded:
   ```powershell
   python manage.py migrate
   ```
4. **Start the Development Server:**
   ```powershell
   python manage.py runserver
   ```
5. **Open Browser:**
   Go to [http://127.0.0.1:8000/](http://127.0.0.1:8000/) to browse the homepage.

---

## 3. Testing the Booking Flow

1. On the home page, scroll to **Adventure Zones** or the **Gaming Experience** slider.
2. Click **Book Now** on the **Indoor Cricket Arena** section.
3. On the booking page (`/booking`):
   - Choose a future date on the interactive calendar.
   - Click to highlight an available slot on the right (e.g. `6:00 PM`).
   - Choose the number of players using the stepper (validates between 1 and 12).
   - Click **Next**.
4. On the checkout page (`/checkout`):
   - Fill in customer details.
   - Enter card details (the credit card number adds spaces automatically, and expiry date inserts `/` automatically).
   - Click **Proceed to Payment**.
5. Watch the payment loading overlay process (runs for 1.5 seconds) and verify redirect to the Booking Confirmed page (`/booking-confirmed`).

---

## 4. Administrator Panel

Manage slots and bookings using Django's built-in administration board:

1. Navigate to: [http://127.0.0.1:8000/admin/](http://127.0.0.1:8000/admin/)
2. Log in using the created admin account:
   - **Username:** `admin`
   - **Password:** `adminpassword`
3. under **Booking app**:
   - **Bookings:** View details, edit player count, or change booking status to `Cancelled` (doing so automatically frees up the slot for the target date).
   - **Time slots:** Enable/disable slots, add new slot times, or remove existing ones dynamically without editing any code.
   - **Users:** Create new administrator credentials or manage existing admin accounts.
