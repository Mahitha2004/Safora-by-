document.addEventListener('DOMContentLoaded', () => {
    // --- Live Clock Functionality ---
    const clockContainer = document.getElementById('clock-container');
    function updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        clockContainer.textContent = timeString;
    }
    updateClock();
    setInterval(updateClock, 1000);

    // --- Element References ---
    const fetchButton = document.getElementById('fetch-button');
    const messageContainer = document.getElementById('message-container');
    const locationButton = document.getElementById('location-button');
    const statusContainer = document.getElementById('status-container');
    const reasonInput = document.getElementById('reason-input');
    const sendOnceButton = document.getElementById('send-once-button');
    let watchId = null;

    // --- Message/Reason Fetcher ---
    fetchButton.addEventListener('click', async () => {
        try {
            const response = await fetch('http://127.0.0.1:5000/api/message');
            const data = await response.json();
            messageContainer.textContent = data.content;
        } catch (error) {
            messageContainer.textContent = 'Failed to fetch reason. Is the server running?';
        }
    });

    // --- Location Broadcaster ---
    locationButton.addEventListener('click', () => {
        watchId ? stopWatchingLocation() : startWatchingLocation();
    });

    function startWatchingLocation() {
        if (!navigator.geolocation) {
            statusContainer.textContent = 'Geolocation is not supported.';
            return;
        }
        const options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 };
        watchId = navigator.geolocation.watchPosition(handleLocationSuccess, handleLocationError, options);
        updateUI(true);
    }

    function stopWatchingLocation() {
        if (watchId) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
        }
        updateUI(false);
    }

    function updateUI(isWatching) {
        reasonInput.disabled = isWatching;
        const existingIcon = locationButton.querySelector('i');
        if(existingIcon) existingIcon.remove();

        if (isWatching) {
            locationButton.textContent = 'Stop Broadcasting';
            locationButton.prepend(createIcon('fa-solid fa-stop-circle'));
        } else {
            locationButton.textContent = 'Broadcast Live Location';
            locationButton.prepend(createIcon('fa-solid fa-location-crosshairs'));
            statusContainer.textContent = 'Location tracking stopped.';
        }
    }
    function createIcon(className) {
        const icon = document.createElement('i');
        icon.className = className;
        return icon;
    }
    
    function handleLocationSuccess(position) {
        const { latitude, longitude, accuracy } = position.coords;
        const reason = reasonInput.value;
        statusContainer.innerHTML = `Broadcasting...<br>
                                     Lat: ${latitude.toFixed(5)}, Lon: ${longitude.toFixed(5)}<br>
                                     Accuracy: ~${Math.round(accuracy)} meters`;
        sendLocationToServer({ latitude, longitude, reason, accuracy });
    }

    function handleLocationError(error) {
        stopWatchingLocation();
        statusContainer.textContent = `Error: ${error.message}`;
    }

    async function sendLocationToServer(data) {
        try {
            await fetch('http://127.0.0.1:5000/api/location', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
        } catch (error) {
            stopWatchingLocation();
        }
    }
    
    // --- Logic for the "Send Location Once" button ---
    sendOnceButton.addEventListener('click', () => {
        if (!navigator.geolocation) {
            statusContainer.textContent = 'Geolocation is not supported.';
            return;
        }
        statusContainer.textContent = 'Getting your location...';
        const options = { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 };
        navigator.geolocation.getCurrentPosition(handleOneTimeSuccess, handleLocationError, options);
    });

    function handleOneTimeSuccess(position) {
        const { latitude, longitude, accuracy } = position.coords;
        const reason = reasonInput.value;
        statusContainer.innerHTML = `Location sent successfully!<br>
                                     Lat: ${latitude.toFixed(5)}, Lon: ${longitude.toFixed(5)}`;
        sendLocationToServer({ latitude, longitude, reason, accuracy });
    }

    // --- Menstrual Cycle Calculator ---
    const lastPeriodInput = document.getElementById('last-period-date');
    const cycleLengthInput = document.getElementById('cycle-length');
    const calculateButton = document.getElementById('calculate-cycle-button');
    const resultsDiv = document.getElementById('cycle-results');
    calculateButton.addEventListener('click', () => {
        if (!lastPeriodInput.value) {
            alert('Please select the start date of your last period.');
            return;
        }
        const startDate = new Date(lastPeriodInput.value);
        const cycleLength = parseInt(cycleLengthInput.value);
        const nextPeriodDate = new Date(startDate);
        nextPeriodDate.setDate(startDate.getDate() + cycleLength);
        const fertileStart = new Date(startDate);
        fertileStart.setDate(startDate.getDate() + 11);
        const fertileEnd = new Date(startDate);
        fertileEnd.setDate(startDate.getDate() + 17);
        resultsDiv.style.display = 'block';
        resultsDiv.innerHTML = `
            <p><strong>Estimated Next Period:</strong> <span>${formatDate(nextPeriodDate)}</span></p>
            <p><strong>Approximate Fertile Window:</strong> <span>${formatDate(fertileStart)} to ${formatDate(fertileEnd)}</span></p>
            <p style="font-size: 0.8rem; color: var(--text-medium); margin-top: 1rem;"><i>Disclaimer: This is an estimation for informational purposes only.</i></p>
        `;
    });
    function formatDate(date) {
        return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    // --- Health & Safety Hub Tabs ---
    const tabs = document.querySelectorAll('.tab-link');
    const contents = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = tab.getAttribute('data-tab');
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(targetId).classList.add('active');
        });
    });
});