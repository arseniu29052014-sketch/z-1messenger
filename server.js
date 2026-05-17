const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit '10mb' }));
app.use(express.static(__dirname));

const DB_FILE = '.db.json';

function loadDB() {
    if (fs.existsSync(DB_FILE)) return JSON.parse(fs.readFileSync(DB_FILE));
    return { users {}, messages {} };
}
function saveDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }

app.post('register', (req, res) = {
    const { username, password, displayName } = req.body;
    const db = loadDB();
    if (db.users[username]) return res.json({ error 'Занят' });
    db.users[username] = {
        username, displayName displayName  username,
        password btoa(password),
        avatar '😀', bio '', birthDate '', friends [], online true
    };
    saveDB(db);
    res.json({ ok true });
});

app.post('login', (req, res) = {
    const { username, password } = req.body;
    const db = loadDB();
    const user = db.users[username];
    if (user && atob(user.password) === password) {
        res.json({ ok true, user { ...user, password undefined } });
    } else res.json({ error 'Неверно' });
});

app.get('searchq', (req, res) = {
    const db = loadDB();
    const results = [];
    for (let u in db.users) {
        if (u !== req.query.me && (u.includes(req.params.q)  db.users[u].displayName.includes(req.params.q))) {
            results.push({ username u, displayName db.users[u].displayName, avatar db.users[u].avatar });
        }
    }
    res.json(results);
});

app.post('add-friend', (req, res) = {
    const { myName, friendName } = req.body;
    const db = loadDB();
    if (!db.users[myName].friends.includes(friendName)) {
        db.users[myName].friends.push(friendName);
        saveDB(db);
    }
    res.json({ ok true });
});

app.get('friendsusername', (req, res) = {
    const db = loadDB();
    const user = db.users[req.params.username];
    const friends = [];
    for (let f of (user.friends  [])) {
        if (db.users[f]) friends.push({ username f, displayName db.users[f].displayName, avatar db.users[f].avatar });
    }
    res.json(friends);
});

app.post('send', (req, res) = {
    const { from, to, text } = req.body;
    const db = loadDB();
    const msg = { from, to, text, time Date.now(), read false };
    if (!db.messages[from]) db.messages[from] = {};
    if (!db.messages[from][to]) db.messages[from][to] = [];
    if (!db.messages[to]) db.messages[to] = {};
    if (!db.messages[to][from]) db.messages[to][from] = [];
    db.messages[from][to].push(msg);
    db.messages[to][from].push(msg);
    saveDB(db);
    res.json({ ok true });
});

app.get('messagesuser1user2', (req, res) = {
    const db = loadDB();
    const msgs = db.messages[req.params.user1].[req.params.user2]  [];
    res.json(msgs);
});

app.post('update-profile', (req, res) = {
    const { username, displayName, avatar, bio, birthDate } = req.body;
    const db = loadDB();
    if (db.users[username]) {
        if (displayName) db.users[username].displayName = displayName;
        if (avatar) db.users[username].avatar = avatar;
        if (bio) db.users[username].bio = bio;
        if (birthDate) db.users[username].birthDate = birthDate;
        saveDB(db);
    }
    res.json({ ok true });
});

app.get('', (req, res) = {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = 3000;
app.listen(PORT, () = {
    console.log(`✅ Сервер на httplocalhost3000`);
});