document.getElementById('logoutButton').addEventListener('click', function() {
    fetch('logout.php', {
        method: 'POST',
    })
    .then(response => response.json())
    .then(data => {
        if (data.status === 'success') {
            // Clear local storage and redirect to login page
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('currentUser');
            alert(data.message);
            window.location.href = 'login.html';
        } else {
            alert("Failed to log out. Please try again.");
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert("An error occurred during logout.");
    });
});
