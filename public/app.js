// Frontend - intentionally messy code

var currentJoke = null;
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

function fetchJoke() {
    fetch('/api/joke')
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            currentJoke = data;
            document.getElementById('setup').innerText = data.setup;
            document.getElementById('punchline').innerText = "";
            document.getElementById('revealBtn').style.display = 'inline-block';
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
