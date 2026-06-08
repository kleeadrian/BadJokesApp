// Frontend - intentionally messy code

var currentJoke = null;
var currentRating = 0;
var debugMode = true;
var unusedFrontendVar = "nobody uses me"

document.getElementById('newJokeBtn').addEventListener('click', function() {
    fetchJoke()
});

document.getElementById('revealBtn').addEventListener('click', function() {
    if (currentJoke != null) {
        document.getElementById('punchline').innerText = currentJoke.punchline;
        document.getElementById('revealBtn').style.display = 'none';
    }
});

// Star rating handlers
var starEls = document.querySelectorAll('.star');
for (var s = 0; s < starEls.length; s++) {
    starEls[s].addEventListener('click', function(e) {
        var val = parseInt(e.target.getAttribute('data-value'));
        currentRating = val;
        paintStars(val);
    });
}

function paintStars(value) {
    var els = document.querySelectorAll('.star');
    for (var i = 0; i < els.length; i++) {
        if (i < value) {
            els[i].classList.add('active');
            els[i].innerHTML = '&#9733;';
        } else {
            els[i].classList.remove('active');
            els[i].innerHTML = '&#9734;';
        }
    }
}

document.getElementById('submitReviewBtn').addEventListener('click', function() {
    if (currentJoke == null) {
        return;
    }
    if (currentRating == 0) {
        alert("Pick a star rating first!");
        return;
    }
    var comment = document.getElementById('reviewComment').value;
    fetch('/api/joke/' + currentJoke.id + '/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: currentRating, comment: comment })
    })
        .then(function(r) { return r.json(); })
        .then(function() {
            document.getElementById('reviewComment').value = "";
            loadReviewSummary(currentJoke.id);
        })
        .catch(function() {
            console.log("review failed")
        });
});

function loadReviewSummary(jokeId) {
    fetch('/api/joke/' + jokeId + '/reviews')
        .then(function(r) { return r.json(); })
        .then(function(data) {
            var summaryEl = document.getElementById('reviewSummary');
            if (data.count == 0) {
                summaryEl.innerText = "No reviews yet — be the first!";
            } else {
                var rounded = Math.round(data.average * 10) / 10;
                summaryEl.innerText = "Average: " + rounded + " / 5 from " + data.count + " review(s)";
            }
        });
}

function fetchJoke() {
    fetch('/api/joke')
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            currentJoke = data;
            currentRating = 0;
            paintStars(0);
            document.getElementById('setup').innerText = data.setup;
            document.getElementById('punchline').innerText = "";
            document.getElementById('revealBtn').style.display = 'inline-block';
            document.getElementById('reviewSection').style.display = 'block';
            loadReviewSummary(data.id);
            if (debugMode == true) {
                console.log("Fetched joke: ", data)
            }
        })
        .catch(function(err) {
            console.log("oops")
        });
}

// Dead helper
function formatJoke(joke) {
    var output = joke.setup + " ... " + joke.punchline;
    return output;
}
