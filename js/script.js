let isLoggedIn = localStorage.getItem("isLoggedIn"); // This should be set after user login
let currentUser = localStorage.getItem("currentUser"); // Store the logged-in user's account details

if (isLoggedIn && currentUser) {
    location.href = "voting.html";
}

function validateAge() {
    const dob = document.getElementById("dob").value;
    if (!dob) {
        document.getElementById("message").textContent = "Please enter your date of birth.";
        return false;
    }

    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    if (age >= 18) {
        return true; // Allow form submission
    } else {
        document.getElementById("message").textContent = "You must be 18 or older to vote.";
        return false; // Prevent form submission
    }
}


document.getElementById('sendOtpButton').addEventListener('click', function() {
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;

    if (email && phone) {
        fetch('/php/send_otp.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `email=${email}&phone=${phone}`
        })
        .then(response => response.json())
        .then(data => {
            document.getElementById('message').textContent = data.message;
        })
        .catch(error => console.error('Error:', error));
    } else {
        alert("Please enter email and phone number.");
    }
});

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    if (!validateAge()) return;

    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const aadhar_number = document.getElementById('aadhar_number').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const dob = document.getElementById('dob').value;

    fetch('/php/login.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `name=${encodeURIComponent(name)}&phone=${encodeURIComponent(phone)}&aadhar_number=${encodeURIComponent(aadhar_number)}&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}&dob=${encodeURIComponent(dob)}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            localStorage.setItem('isLoggedIn', true);
            localStorage.setItem('currentUser', data.name);
            localStorage.setItem('id', data.id);
            window.location.href = 'voting.html';
        } else {
            alert(data.message);
        }
    })
    .catch(error => console.error('Error:', error));
});

document.getElementById("sendOtpButton").addEventListener("click", function() {
    // Generate a random 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000);
    
    // Display the OTP in an alert box
    alert("Your OTP is: " + otp);
    
    // Optionally, set OTP to a hidden input for server verification
    document.getElementById("otp").value = otp;
});
