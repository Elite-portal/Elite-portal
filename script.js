firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const seatsPerTable = 2; // change to 10 before the real event

function showCard(guest) {
    document.getElementById("cardName").textContent = guest.name;
    document.getElementById("cardPhone").textContent = guest.phone;
    document.getElementById("cardSeat").textContent = guest.seat;
    document.getElementById("cardTable").textContent = guest.table;
    document.getElementById("card").style.display = "block";
}

function registerGuest() {
    let name = document.getElementById("guestName").value.trim();
    let phone = document.getElementById("guestPhone").value.replace(/[^0-9+]/g, "");

    if (name === "" || phone === "") {
        alert("Please enter your name and a valid phone number!");
        return;
    }

    let guestRef = db.collection("guests").doc(phone);
    let counterRef = db.collection("settings").doc("counter");

    db.runTransaction(function (transaction) {
        return transaction.get(guestRef).then(function (guestDoc) {
            if (guestDoc.exists) {
                return guestDoc.data();
            }
            return transaction.get(counterRef).then(function (counterDoc) {
                let lastSeat = counterDoc.exists ? counterDoc.data().lastSeat : 0;
                let seat = lastSeat + 1;
                let table = Math.ceil(seat / seatsPerTable);
                let guest = { name: name, phone: phone, seat: seat, table: table };

                transaction.set(guestRef, guest);
                transaction.set(counterRef, { lastSeat: seat });
                return guest;
            });
        });
    }).then(function (guest) {
        showCard(guest);
    }).catch(function (error) {
        alert("Something went wrong: " + error.message);
    });
}