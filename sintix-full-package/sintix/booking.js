// booking.js
document.addEventListener('DOMContentLoaded', function() {
   
    
    let currentDate = new Date();
    let selectedDate = null;
    let selectedSlotId = null;
    let playerCount = 1;

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const monthYearLabel = document.getElementById('month-year-label');
    const calendarDays = document.getElementById('calendar-days');
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const slotsContainer = document.getElementById('slots-container');
    const btnMinus = document.getElementById('btn-minus');
    const btnPlus = document.getElementById('btn-plus');
    const playersVal = document.getElementById('players-val');
    const btnNext = document.getElementById('btn-next');
    const errorMsgBox = document.getElementById('booking-error-msg');

    // Stepper logic
    btnMinus.addEventListener('click', function() {
        if (playerCount > 1) {
            playerCount--;
            playersVal.textContent = playerCount;
        }
    });

    btnPlus.addEventListener('click', function() {
        if (playerCount < 12) {
            playerCount++;
            playersVal.textContent = playerCount;
        }
    });

    // Calendar month navigation
    prevMonthBtn.addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });

    nextMonthBtn.addEventListener('click', function() {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });

    // Main calendar renderer
    function renderCalendar() {
        calendarDays.innerHTML = '';
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        monthYearLabel.textContent = `${monthNames[month]} ${year}`;

        // Get first day of the month
        const firstDay = new Date(year, month, 1).getDay();
        // Get number of days in the month
        const numDays = new Date(year, month + 1, 0).getDate();

        // Render empty padding slots for preceding days
        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.classList.add('calendar-day', 'empty');
            calendarDays.appendChild(emptyDay);
        }

        // Today's date for comparison
        const today = new Date();
        today.setHours(0,0,0,0);

        // Render calendar days
        for (let day = 1; day <= numDays; day++) {
            const dayCell = document.createElement('div');
            dayCell.classList.add('calendar-day');
            dayCell.textContent = day;

            const cellDate = new Date(year, month, day);
            cellDate.setHours(0,0,0,0);

            if (cellDate < today) {
                dayCell.classList.add('past');
            } else {
                dayCell.classList.add('future');
                if (cellDate.getTime() === today.getTime()) {
                    dayCell.classList.add('today');
                }

                // Check if this date was previously selected
                if (selectedDate && 
                    selectedDate.getDate() === day && 
                    selectedDate.getMonth() === month && 
                    selectedDate.getFullYear() === year) {
                    dayCell.classList.add('selected');
                }

                // Click handler for selectable day
                dayCell.addEventListener('click', function() {
                    document.querySelectorAll('.calendar-day.selected').forEach(el => {
                        el.classList.remove('selected');
                    });
                    dayCell.classList.add('selected');
                    selectedDate = new Date(year, month, day);
                    selectedSlotId = null;
                    btnNext.classList.add('disabled');
                    fetchSlots(selectedDate);
                });
            }

            calendarDays.appendChild(dayCell);
        }
    }

    // Fetch slots via AJAX API
    function fetchSlots(dateObj) {
        // Format YYYY-MM-DD
        const yyyy = dateObj.getFullYear();
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dd = String(dateObj.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;

        slotsContainer.innerHTML = `
            <div class="info-message">
                <span class="icon fa fa-spinner fa-spin"></span>
                <p>Checking available slots...</p>
            </div>
        `;

        fetch(`/booking/get-slots/?date=${dateStr}`)
            .then(response => response.json())
            .then(data => {
                slotsContainer.innerHTML = '';
                if (data.error) {
                    slotsContainer.innerHTML = `
                        <div class="no-slots-msg">${data.error}</div>
                    `;
                    return;
                }

                if (!data.slots || data.slots.length === 0) {
                    slotsContainer.innerHTML = `
                        <div class="no-slots-msg">
                            <span class="icon fa fa-times-circle" style="font-size: 40px; color: #ff6b70; display: block; margin-bottom: 10px;"></span>
                            No slots available for this date. Please select another date.
                        </div>
                    `;
                    return;
                }

                // Create slots buttons grid
                const slotsGrid = document.createElement('div');
                slotsGrid.classList.add('slots-grid-container');

                data.slots.forEach(slot => {
                    const slotBtn = document.createElement('button');
                    slotBtn.type = 'button';
                    slotBtn.classList.add('slot-btn');
                    slotBtn.textContent = slot.time;
                    slotBtn.dataset.slotId = slot.id;

                    if (!slot.available) {
                        slotBtn.classList.add('disabled');
                        slotBtn.disabled = true;
                    } else {
                        slotBtn.addEventListener('click', function() {
                            document.querySelectorAll('.slot-btn.selected').forEach(el => {
                                el.classList.remove('selected');
                            });
                            slotBtn.classList.add('selected');
                            selectedSlotId = slot.id;
                            btnNext.classList.remove('disabled');
                            errorMsgBox.style.display = 'none';
                        });
                    }

                    slotsGrid.appendChild(slotBtn);
                });

                slotsContainer.appendChild(slotsGrid);
            })
            .catch(err => {
                slotsContainer.innerHTML = `
                    <div class="no-slots-msg">Failed to load available slots. Please try again.</div>
                `;
                console.error(err);
            });
    }

    // Next page handler
    btnNext.addEventListener('click', function() {
        if (!selectedDate) {
            showError("Please select a date on the calendar first.");
            return;
        }
        if (!selectedSlotId) {
            showError("Please select an available time slot.");
            return;
        }

        const yyyy = selectedDate.getFullYear();
        const mm = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const dd = String(selectedDate.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;

        // Redirect to checkout
        window.location.href = `/checkout?date=${dateStr}&slot_id=${selectedSlotId}&players=${playerCount}`;
    });

    function showError(msg) {
        errorMsgBox.textContent = msg;
        errorMsgBox.style.display = 'inline-block';
    }

    // Initialize calendar
    renderCalendar();
    
    // Parse URL query parameter errors if any
    const urlParams = new URLSearchParams(window.location.search);
    const errorParam = urlParams.get('error');
    if (errorParam === 'slot_unavailable') {
        showError("The slot you selected is no longer available. Please select another slot.");
    } else if (errorParam === 'missing_parameters' || errorParam === 'invalid_parameters') {
        showError("Invalid booking parameters. Please choose a date and slot again.");
    }
});
