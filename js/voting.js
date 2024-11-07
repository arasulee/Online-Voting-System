// Simulate user login status (In reality, you'd check this on the server)
let isLoggedIn = localStorage.getItem("isLoggedIn"); // This should be set after user login
let currentUser = localStorage.getItem("currentUser"); // Store the logged-in user's account details
let userVotes = JSON.parse(localStorage.getItem("userVotes")) || {}; // Store voted users in localStorage

// Check if user is logged in
if (!isLoggedIn) {
    // Redirect to login page if not logged in
    window.location.href = 'login.html';
}

// Voting form submission logic
document.getElementById('voting-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const selectedCandidate = document.querySelector('input[name="candidateName"]:checked');
    
    if (selectedCandidate) {
        document.getElementById('result').innerText = `You voted for ${selectedCandidate.nextElementSibling.alt}`;
    } else {
        alert('Please select a candidate before voting.');
    }
});

// Submit voting form
document.getElementById('voting-form').addEventListener('submit', function (e) {
    e.preventDefault();

    const selectedCandidate = document.querySelector('input[name="candidateName"]:checked');
    
    if (!selectedCandidate) {
        alert("Please select a candidate before voting.");
        return;
    }

    // Get the candidate's name from the selected radio button
    const candidateName = selectedCandidate.value;

    // Mark the vote for the current user and save it in localStorage
    userVotes[currentUser] = candidateName; // Store the candidate voted by this user
    localStorage.setItem("userVotes", JSON.stringify(userVotes));

    // Show the result
    document.getElementById('result').textContent = `You voted for ${candidateName}!`;
    alert("Thank you for voting!");

    // Optionally redirect or show confirmation
    setTimeout(() => {
        window.location.href = 'thankyou.html'; // Redirect to a thank you page (if desired)
    }, 500);
});

//for recording and web cam

// Timer for voting
let timeLeft = 45;
const timerElement = document.getElementById('timer');

function startTimer() {
    const timer = setInterval(() => {
        if (timeLeft <= 0) {
            clearInterval(timer);
            alert("Time's up! Please try voting again.");
            document.getElementById("vote-button").disabled = true; // Disable voting button after time's up
        } else {
            timerElement.innerText = `Time left: ${timeLeft}s`;
        }
        timeLeft -= 1;
    }, 1000);
}

const video = document.getElementById('video');
        const canvas = document.getElementById('canvas');
        const captureButton = document.getElementById('capture');
        const votingForm = document.getElementById('voting-form');

        // Request video stream
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => video.srcObject = stream)
            .catch(error => alert('Camera access denied'));

        // Capture photo on button click
        captureButton.addEventListener('click', () => {
            const context = canvas.getContext('2d');
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataURL = canvas.toDataURL('image/png');
            const user_id = localStorage.getItem('id');

            // Send captured photo to server for validation
            fetch('http://localhost:3000/php/save_photo.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user_id, photo: dataURL })
            })
            .then(response => response.json())
            .then(data => {
                if (data.hasVoted) {
                    alert('You have already voted!');
                } else {
                    // Show voting form if not already voted
                    votingForm.style.display = 'block';
                }
            })
            .catch(error => alert('Error capturing photo.' + error.message));
        });

        // Submit the vote
        votingForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const selectedCandidate = document.querySelector('input[name="candidateName"]:checked').value;

            fetch('http://localhost:3000/php/voting.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: 'unique_user_id', candidate: selectedCandidate })
            })
            .then(response => response.json())
            .then(data => alert(data.message))
            .catch(error => alert('Error voting.' + error));
        });

// Screen and Webcam Recording
async function startRecording() {
    try {
        // Request screen and webcam access
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const webcamStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        
        // Combine both streams
        const combinedStream = new MediaStream([
            ...screenStream.getVideoTracks(),
            ...webcamStream.getVideoTracks()
        ]);

        const mediaRecorder = new MediaRecorder(combinedStream);
        const chunks = [];

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                chunks.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            // Create a blob from the recorded chunks
            const blob = new Blob(chunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            
            // For demonstration purposes, add a link to download the recording
            const resultDiv = document.getElementById('result');
            const downloadLink = document.createElement('a');
            downloadLink.href = url;
            downloadLink.download = 'voting_recording.webm';
            downloadLink.innerText = 'Download Recording';
            resultDiv.appendChild(downloadLink);
        };

        mediaRecorder.start();

        // Stop recording once the vote is cast
        document.getElementById('voting-form').addEventListener('submit', (event) => {
            event.preventDefault();
            mediaRecorder.stop();
            alert("Vote submitted successfully!");
        });

    } catch (error) {
        console.error("Error accessing screen or webcam:", error);
        alert("Could not access screen or webcam. Please allow permissions and try again.");
    }
}

// Start the timer and recording when the page loads
window.onload = () => {
    startTimer();
    startRecording();
};

document.getElementById('voting-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    const selectedCandidate = document.querySelector('input[name="candidate"]:checked');

    if (selectedCandidate) {
        const candidateName = selectedCandidate.nextElementSibling.alt;

        try {
            const response = await fetch('http://localhost:3000/php/voting.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ candidateName })
            });

            const data = await response.json();
            if (data.success) {
                document.getElementById('result').innerText = `You voted for ${candidateName}.`;
            } else {
                alert('Error voting. Please try again.');
            }
        } catch (error) {
            alert('Error connecting to server.');
        }
    } else {
        alert('Please select a candidate before voting.');
    }
});

// document.getElementById('view-results').addEventListener('click', async function () {
//     try {
//         const response = await fetch('http://localhost:3000/php/voting.php');
//         const results = await response.json();

//         const resultsContainer = document.getElementById('results-container');
//         resultsContainer.innerHTML = '';

//         results.forEach(candidate => {
//             const candidateResult = document.createElement('p');
//             candidateResult.innerText = `${candidate.name}: ${candidate.votes} votes`;
//             resultsContainer.appendChild(candidateResult);
//         });
//     } catch (error) {
//         alert('Error fetching results.');
//     }
// });
