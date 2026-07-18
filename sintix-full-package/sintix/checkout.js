// checkout.js

<script src="https://sandbox.web.squarecdn.com/v1/square.js"></script>

document.addEventListener('DOMContentLoaded', function() {

     let card;

    try {

        console.log("APP ID ====", SQUARE_APPLICATION_ID);
console.log("LOCATION ID =", SQUARE_LOCATION_ID);

        const payments = Square.payments(
            SQUARE_APPLICATION_ID,
            SQUARE_LOCATION_ID
        );

         card = await payments.card();

        await card.attach('#card-container');


    } catch (error) {

        console.error("Square initialization error:", error);

        cardErrors.innerHTML =
            "Unable to load payment system.";

    }



    const form = document.getElementById('checkout-form');
    const payButton = document.getElementById('pay-button');
    const paymentOverlay = document.getElementById('payment-overlay');

    const firstNameInput = document.getElementById('first_name');
    const lastNameInput = document.getElementById('last_name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
  
    const squareTokenInput = document.getElementById('square_token'); 
    const cardErrors = document.getElementById('card-errors');

    // const cardNameInput = document.getElementById('card_name');
    // const cardNumberInput = document.getElementById('card_number');
    // const expiryDateInput = document.getElementById('expiry_date');
    // const cvvInput = document.getElementById('cvv');

    // Auto-format card number: add spaces every 4 digits
    // cardNumberInput.addEventListener('input', function(e) {
    //     let val = e.target.value.replace(/\D/g, '');
    //     let formatted = '';
    //     for (let i = 0; i < val.length && i < 16; i++) {
    //         if (i > 0 && i % 4 === 0) {
    //             formatted += ' ';
    //         }
    //         formatted += val[i];
    //     }
    //     e.target.value = formatted;
    // });

    // Auto-format expiry date: MM/YY
    // expiryDateInput.addEventListener('input', function(e) {
    //     let val = e.target.value.replace(/\D/g, '');
    //     let formatted = '';
    //     if (val.length > 0) {
    //         formatted += val.substring(0, 2);
    //         if (val.length > 2) {
    //             formatted += '/' + val.substring(2, 4);
    //         }
    //     }
    //     e.target.value = formatted;
    // });

    // Limit CVV to digits only
    // cvvInput.addEventListener('input', function(e) {
    //     e.target.value = e.target.value.replace(/\D/g, '').substring(0, 4);
    // });


        /*
        Initialize Square Payment
    */

   


  
    // Clear error style on input change
    const allInputs = [
        firstNameInput, lastNameInput, emailInput, phoneInput,
        cardNameInput, cardNumberInput, expiryDateInput, cvvInput
    ];
    allInputs.forEach(input => {
        input.addEventListener('input', function() {
            input.classList.remove('is-invalid');
            const errDiv = document.getElementById(`err-${input.id}`);
            if (errDiv) {
                errDiv.textContent = '';
                errDiv.style.display = 'none';
            }
        });
    });

    // Form submission validation & dummy payment delay
    form.addEventListener('submit', function(e) {
        e.preventDefault(); // Prevent immediate submission

        let hasErrors = false;

        // Reset errors
        allInputs.forEach(input => {
            input.classList.remove('is-invalid');
            const errDiv = document.getElementById(`err-${input.id}`);
            if (errDiv) {
                errDiv.textContent = '';
                errDiv.style.display = 'none';
            }
        });

        // 1. Validate First Name
        if (!firstNameInput.value.trim()) {
            showInputError(firstNameInput, "First Name is required.");
            hasErrors = true;
        }

        // 2. Validate Last Name
        if (!lastNameInput.value.trim()) {
            showInputError(lastNameInput, "Last Name is required.");
            hasErrors = true;
        }

        // 3. Validate Email
        const emailVal = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailVal) {
            showInputError(emailInput, "Email address is required.");
            hasErrors = true;
        } else if (!emailRegex.test(emailVal)) {
            showInputError(emailInput, "Please enter a valid email address.");
            hasErrors = true;
        }

        // 4. Validate Phone
        if (!phoneInput.value.trim()) {
            showInputError(phoneInput, "Phone number is required.");
            hasErrors = true;
        }

        // 5. Validate Card Name
        if (!cardNameInput.value.trim()) {
            showInputError(cardNameInput, "Name on Card is required.");
            hasErrors = true;
        }

        // 6. Validate Card Number (16 digits check)
        const rawCardNum = cardNumberInput.value.replace(/\s/g, '');
        if (!rawCardNum) {
            showInputError(cardNumberInput, "Card Number is required.");
            hasErrors = true;
        } else if (rawCardNum.length < 15 || rawCardNum.length > 16) {
            showInputError(cardNumberInput, "Please enter a valid 15 or 16-digit card number.");
            hasErrors = true;
        }

        // 7. Validate Expiry Date
        const expiryVal = expiryDateInput.value;
        const expiryRegex = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
        if (!expiryVal) {
            showInputError(expiryDateInput, "Expiry Date is required.");
            hasErrors = true;
        } else if (!expiryRegex.test(expiryVal)) {
            showInputError(expiryDateInput, "Use MM/YY format (e.g. 12/28).");
            hasErrors = true;
        }

        // 8. Validate CVV (3 or 4 digits)
        const cvvVal = cvvInput.value;
        if (!cvvVal) {
            showInputError(cvvInput, "CVV is required.");
            hasErrors = true;
        } else if (cvvVal.length < 3 || cvvVal.length > 4) {
            showInputError(cvvVal, "CVV must be 3 or 4 digits.");
            hasErrors = true;
        }

        if (hasErrors) {
            // Scroll to the first error
            const firstError = document.querySelector('.is-invalid');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // Simulating Payment Gateways with a Loading Overlay
        paymentOverlay.style.display = 'flex';

        // Submit the form after 1.5 seconds loading simulation
        setTimeout(function() {
            form.submit();
        }, 1500);
    });

    function showInputError(input, message) {
        input.classList.add('is-invalid');
        const errDiv = document.getElementById(`err-${input.id}`);
        if (errDiv) {
            errDiv.textContent = message;
            errDiv.style.display = 'block';
        }
    }
});
