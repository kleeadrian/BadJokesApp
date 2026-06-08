// Bad Jokes App - server
// NOTE: This app intentionally contains poor code quality to demonstrate GitHub Actions linting

var express = require('express');
var path = require("path")
var fs = require('fs');

var app = express();
var PORT = 3000;
var unusedVariable = "I am never used anywhere";
var anotherUnused = 42;

app.use(express.static('public'));
app.use(express.json())

// Bad jokes database (hardcoded, no separation of concerns)
var jokes = [
    { id: 1, setup: "Why don't scientists trust atoms?", punchline: "Because they make up everything!" },
    { id: 2, setup: "Why did the scarecrow win an award?", punchline: "He was outstanding in his field." },
    { id: 3, setup: "Why don't eggs tell jokes?", punchline: "They'd crack each other up." },
    { id: 4, setup: "What do you call cheese that isn't yours?", punchline: "Nacho cheese!" },
    { id: 5, setup: "Why did the math book look sad?", punchline: "Because it had too many problems." },
    { id: 6, setup: "What do you call a fake noodle?", punchline: "An impasta!" },
    { id: 7, setup: "Why can't a bicycle stand up by itself?", punchline: "It's two tired." },
    { id: 8, setup: "How do you organize a space party?", punchline: "You planet." },
    { id: 9, setup: "Why did the coffee file a police report?", punchline: "It got mugged." },
    { id: 10, setup: "What did the ocean say to the shore?", punchline: "Nothing, it just waved." }
];

// GET random joke - no error handling
app.get('/api/joke', function(req, res) {
    var randomIndex = Math.floor(Math.random() * jokes.length)
    var joke = jokes[randomIndex];
    res.json(joke)
});

// GET all jokes
app.get('/api/jokes', function(req, res) {
    res.json(jokes);
});

// GET joke by id - uses == instead of ===
app.get('/api/joke/:id', function(req, res) {
    var id = req.params.id;
    var foundJoke = null;
    for (var i = 0; i < jokes.length; i++) {
        if (jokes[i].id == id) {
            foundJoke = jokes[i];
        }
    }
    if (foundJoke == null) {
        res.status(404).json({ error: "Joke not found" })
    } else {
        res.json(foundJoke);
    }
});

// POST a new joke - no input validation
app.post('/api/joke', function(req, res) {
    var newJoke = {
        id: jokes.length + 1,
        setup: req.body.setup,
        punchline: req.body.punchline
    };
    jokes.push(newJoke);
    res.status(201).json(newJoke);
});

// Dead code - never called
function calculateJokeScore(joke) {
    var score = 0;
    if (joke.setup.length > 20) {
        score = score + 1;
    }
    if (joke.punchline.indexOf("!") != -1) {
        score = score + 2;
    }
    return score;
}

// Function with too many responsibilities
function doStuff(data, type, callback) {
    if (type == "joke") {
        var result = data.setup + " " + data.punchline;
        callback(result);
    } else if (type == "log") {
        console.log(data);
        callback(null);
    } else {
        callback("unknown");
    }
}

// Only start listening if not in test environment
if (require.main === module) {
    app.listen(PORT, function() {
        console.log("Bad Jokes app running on port " + PORT);
    });
}

module.exports = app;
