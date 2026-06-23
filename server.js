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
    { id: 1, setup: "Why don't scientists trust atoms?", punchline: "Because they make up everything!", category: "science" },
    { id: 2, setup: "Why did the scarecrow win an award?", punchline: "He was outstanding in his field.", category: "nature" },
    { id: 3, setup: "Why don't eggs tell jokes?", punchline: "They'd crack each other up.", category: "food" },
    { id: 4, setup: "What do you call cheese that isn't yours?", punchline: "Nacho cheese!", category: "food" },
    { id: 5, setup: "Why did the math book look sad?", punchline: "Because it had too many problems.", category: "school" },
    { id: 6, setup: "What do you call a fake noodle?", punchline: "An impasta!", category: "food" },
    { id: 7, setup: "Why can't a bicycle stand up by itself?", punchline: "It's two tired.", category: "vehicles" },
    { id: 8, setup: "How do you organize a space party?", punchline: "You planet.", category: "science" },
    { id: 9, setup: "Why did the coffee file a police report?", punchline: "It got mugged.", category: "food" },
    { id: 10, setup: "What did the ocean say to the shore?", punchline: "Nothing, it just waved.", category: "nature" }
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

// GET jokes search by keyword
app.get('/api/jokes/search', function(req, res) {
    var q = req.query.q;
    if (!q || q.trim() === '') {
        return res.status(400).json({ error: "Query parameter 'q' is required" });
    }
    var term = q.toLowerCase();
    var results = jokes.filter(function(joke) {
        return joke.setup.toLowerCase().indexOf(term) !== -1 ||
               joke.punchline.toLowerCase().indexOf(term) !== -1 ||
               (joke.category && joke.category.toLowerCase().indexOf(term) !== -1);
    });
    res.json(results);
});

// GET all joke categories
app.get('/api/jokes/categories', function(req, res) {
    var categories = [];
    for (var i = 0; i < jokes.length; i++) {
        if (jokes[i].category && categories.indexOf(jokes[i].category) === -1) {
            categories.push(jokes[i].category);
        }
    }
    res.json(categories);
});

// GET random joke by category
app.get('/api/jokes/category/:category', function(req, res) {
    var category = req.params.category.toLowerCase();
    var filtered = jokes.filter(function(j) { return j.category === category; });
    if (filtered.length === 0) {
        return res.status(404).json({ error: "No jokes found for category: " + category });
    }
    var randomIndex = Math.floor(Math.random() * filtered.length);
    res.json(filtered[randomIndex]);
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
        punchline: req.body.punchline,
        category: req.body.category || 'general'
    };
    jokes.push(newJoke);
    res.status(201).json(newJoke);
});

// PUT update a joke by id
app.put('/api/joke/:id', function(req, res) {
    var id = req.params.id;
    var foundIndex = -1;
    for (var i = 0; i < jokes.length; i++) {
        if (jokes[i].id == id) {
            foundIndex = i;
        }
    }
    if (foundIndex === -1) {
        return res.status(404).json({ error: "Joke not found" });
    }
    if (!req.body.setup && !req.body.punchline && !req.body.category) {
        return res.status(400).json({ error: "At least one of setup, punchline, or category is required" });
    }
    jokes[foundIndex] = {
        id: jokes[foundIndex].id,
        setup: req.body.setup !== undefined ? req.body.setup : jokes[foundIndex].setup,
        punchline: req.body.punchline !== undefined ? req.body.punchline : jokes[foundIndex].punchline,
        category: req.body.category !== undefined ? req.body.category : jokes[foundIndex].category
    };
    res.json(jokes[foundIndex]);
});

// DELETE a joke by id
app.delete('/api/joke/:id', function(req, res) {
    var id = req.params.id;
    var foundIndex = -1;
    for (var i = 0; i < jokes.length; i++) {
        if (jokes[i].id == id) {
            foundIndex = i;
        }
    }
    if (foundIndex === -1) {
        return res.status(404).json({ error: "Joke not found" });
    }
    jokes.splice(foundIndex, 1);
    res.status(204).send();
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
