
document.addEventListener("DOMContentLoaded", () => {

    const openingScreen = document.getElementById("openingScreen");
    const homeScreen = document.getElementById("homeScreen");
    const openButton = document.getElementById("openButton");
    const storyButton = document.getElementById("storyButton");
    const heartsContainer = document.getElementById("heartsContainer");

    // OPEN WEBSITE
    openButton.addEventListener("click", () => {

        openingScreen.classList.add("hide");

        setTimeout(() => {
            homeScreen.classList.add("show");
        }, 500);

        // Floating hearts
        createHearts();

    });


    // SCROLL TO OUR STORY
    storyButton.addEventListener("click", () => {

        document.getElementById("welcomeSection").scrollIntoView({
            behavior: "smooth"
        });

    });


    // FLOATING HEARTS ANIMATION
    function createHearts() {

        setInterval(() => {

            const heart = document.createElement("span");

            heart.classList.add("floating-heart");

            heart.innerHTML = Math.random() > 0.5 ? "♡" : "♥";

            heart.style.left = Math.random() * 100 + "vw";

            heart.style.fontSize =
                (Math.random() * 20 + 12) + "px";

            heart.style.animationDuration =
                (Math.random() * 5 + 5) + "s";

            heartsContainer.appendChild(heart);

            setTimeout(() => {
                heart.remove();
            }, 10000);

        }, 700);

    }

});

// =========================
// INTERACTIVE MEMORY CARDS
// =========================

const memoryCards = document.querySelectorAll(".memory-card");

const memoryModal = document.getElementById("memoryModal");

const closeMemory = document.getElementById("closeMemory");

const modalTitle = document.getElementById("modalTitle");

const modalDate = document.getElementById("modalDate");

const modalStory = document.getElementById("modalStory");


// OPEN MEMORY
memoryCards.forEach(card => {

    card.addEventListener("click", () => {

        modalTitle.textContent = card.dataset.title;

        modalDate.textContent = card.dataset.date;

        modalStory.textContent = card.dataset.story;

        memoryModal.classList.add("active");

    });

});


// CLOSE MEMORY
closeMemory.addEventListener("click", () => {

    memoryModal.classList.remove("active");

});


// CLOSE WHEN CLICKING OUTSIDE
memoryModal.addEventListener("click", (event) => {

    if (event.target === memoryModal) {

        memoryModal.classList.remove("active");

    }

});


// CLOSE USING ESCAPE KEY
document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        memoryModal.classList.remove("active");

    }

});

/* =========================
   PHASE 4 - MUSIC PLAYER
========================= */


/* ========================================
   PHASE 4.5 - PERMANENT MUSIC STORAGE
   IndexedDB Music Player
======================================== */

const audio = document.getElementById("audioPlayer");
const upload = document.getElementById("songUpload");

const playButton = document.getElementById("playButton");
const nextButton = document.getElementById("nextButton");
const previousButton = document.getElementById("previousButton");

const songTitle = document.getElementById("songTitle");
const artistName = document.getElementById("artistName");

const progressBar = document.getElementById("progressBar");
const volumeBar = document.getElementById("volumeBar");

const currentTimeText = document.getElementById("currentTime");
const durationText = document.getElementById("duration");

const playlistElement = document.getElementById("playlist");
const songCount = document.getElementById("songCount");

const vinyl = document.querySelector(".vinyl-record");

let songs = [];
let currentSong = -1;
let musicDB = null;


// ========================================
// 1. OPEN INDEXEDDB
// ========================================

function openMusicDatabase() {

    return new Promise((resolve, reject) => {

        const request = indexedDB.open("CintaCayanggMusic", 1);

        request.onupgradeneeded = (event) => {

            const db = event.target.result;

            if (!db.objectStoreNames.contains("songs")) {

                db.createObjectStore("songs", {
                    keyPath: "id",
                    autoIncrement: true
                });

            }

        };

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

    });

}


// ========================================
// 2. SAVE SONG TO DATABASE
// ========================================

function saveSongToDatabase(song) {

    return new Promise((resolve, reject) => {

        const transaction = musicDB.transaction(
            "songs",
            "readwrite"
        );

        const store = transaction.objectStore("songs");

        const request = store.add({
            name: song.name,
            blob: song.blob,
            createdAt: Date.now()
        });

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

    });

}


// ========================================
// 3. GET ALL SAVED SONGS
// ========================================

function getSavedSongs() {

    return new Promise((resolve, reject) => {

        const transaction = musicDB.transaction(
            "songs",
            "readonly"
        );

        const store = transaction.objectStore("songs");

        const request = store.getAll();

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };

    });

}


// ========================================
// 4. DELETE SONG FROM DATABASE
// ========================================

function deleteSongFromDatabase(id) {

    return new Promise((resolve, reject) => {

        const transaction = musicDB.transaction(
            "songs",
            "readwrite"
        );

        const store = transaction.objectStore("songs");

        const request = store.delete(id);

        request.onsuccess = () => {
            resolve();
        };

        request.onerror = () => {
            reject(request.error);
        };

    });

}


// ========================================
// 5. FORMAT TIME
// ========================================

function formatTime(seconds) {

    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;

}


// ========================================
// 6. LOAD SAVED MUSIC
// ========================================

async function initializeMusicPlayer() {

    try {

        musicDB = await openMusicDatabase();

        const savedSongs = await getSavedSongs();

        songs = savedSongs.map(song => ({

            id: song.id,

            name: song.name,

            blob: song.blob,

            url: URL.createObjectURL(song.blob)

        }));

        renderPlaylist();

        if (songs.length > 0) {

            currentSong = 0;

            audio.src = songs[0].url;

            songTitle.textContent = songs[0].name;

            artistName.textContent = "A song for our little world ♡";

            renderPlaylist();

        }

        console.log("Music library loaded successfully ♡");

    } catch (error) {

        console.error("Music database error:", error);

        alert("Unable to load your music library. Please check browser storage settings.");

    }

}


// ========================================
// 7. UPLOAD AND SAVE MUSIC
// ========================================

upload.addEventListener("change", async (event) => {

    const files = Array.from(event.target.files);

    for (const file of files) {

        if (!file.type.startsWith("audio/")) continue;

        try {

            const newSong = {

                name: file.name.replace(/\.[^/.]+$/, ""),

                blob: file

            };

            const savedID = await saveSongToDatabase(newSong);

            const song = {

                id: savedID,

                name: newSong.name,

                blob: file,

                url: URL.createObjectURL(file)

            };

            songs.push(song);

        } catch (error) {

            console.error("Unable to save song:", error);

            alert("One of your songs could not be saved.");

        }

    }

    renderPlaylist();

    if (currentSong === -1 && songs.length > 0) {

        currentSong = 0;

        audio.src = songs[0].url;

        songTitle.textContent = songs[0].name;

        artistName.textContent = "A song for our little world ♡";

        renderPlaylist();

    }

    // Allow same file to be selected again

    upload.value = "";

});


// ========================================
// 8. DISPLAY PLAYLIST
// ========================================

function renderPlaylist() {

    playlistElement.replaceChildren();

    songCount.textContent =
        `${songs.length} song${songs.length === 1 ? "" : "s"} selected`;

    if (songs.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-playlist";

        const heart = document.createElement("span");

        heart.textContent = "♡";

        const message = document.createElement("p");

        message.textContent = "Your songs will appear here.";

        const hint = document.createElement("p");

        hint.textContent = "Add your favourite MP3 files to begin.";

        empty.append(heart, message, hint);

        playlistElement.appendChild(empty);

        return;

    }

    songs.forEach((song, index) => {

        const item = document.createElement("div");

        item.className = "playlist-item";

        if (index === currentSong) {

            item.classList.add("active");

        }

        const info = document.createElement("div");

        info.className = "playlist-item-info";

        const title = document.createElement("h4");

        title.textContent = song.name;

        const subtitle = document.createElement("p");

        subtitle.textContent =
            index === currentSong ? "NOW PLAYING ♡" : "OUR PLAYLIST";

        info.append(title, subtitle);

        const remove = document.createElement("button");

        remove.className = "remove-song";

        remove.type = "button";

        remove.textContent = "×";

        remove.setAttribute("aria-label", "Remove song");

        info.addEventListener("click", () => {

            playSong(index);

        });

        remove.addEventListener("click", (event) => {

            event.stopPropagation();

            removeSong(index);

        });

        item.append(info, remove);

        item.addEventListener("click", () => {

            playSong(index);

        });

        playlistElement.appendChild(item);

    });

}


// ========================================
// 9. PLAY SONG
// ========================================

function playSong(index) {

    if (index < 0 || index >= songs.length) return;

    currentSong = index;

    audio.src = songs[index].url;

    songTitle.textContent = songs[index].name;

    artistName.textContent = "A song for our little world ♡";

    audio.play().catch(error => {

        console.error("Audio playback failed:", error);

    });

    renderPlaylist();

}


// ========================================
// 10. PLAY / PAUSE
// ========================================

playButton.addEventListener("click", () => {

    if (songs.length === 0) {

        upload.click();

        return;

    }

    if (audio.paused) {

        if (currentSong === -1) {

            playSong(0);

        } else {

            audio.play().catch(error => console.error(error));

        }

    } else {

        audio.pause();

    }

});


// ========================================
// 11. NEXT SONG
// ========================================

nextButton.addEventListener("click", () => {

    if (songs.length === 0) return;

    const nextIndex = (currentSong + 1) % songs.length;

    playSong(nextIndex);

});


// ========================================
// 12. PREVIOUS SONG
// ========================================

previousButton.addEventListener("click", () => {

    if (songs.length === 0) return;

    const previousIndex =
        (currentSong - 1 + songs.length) % songs.length;

    playSong(previousIndex);

});


// ========================================
// 13. REMOVE SONG
// ========================================

async function removeSong(index) {

    if (index < 0 || index >= songs.length) return;

    const removedSong = songs[index];

    const wasPlaying = index === currentSong;

    try {

        await deleteSongFromDatabase(removedSong.id);

    } catch (error) {

        console.error("Unable to delete song:", error);

        alert("Unable to remove this song from storage.");

        return;

    }

    URL.revokeObjectURL(removedSong.url);

    songs.splice(index, 1);

    if (songs.length === 0) {

        audio.pause();

        audio.removeAttribute("src");

        audio.load();

        currentSong = -1;

        songTitle.textContent = "Choose Your First Song";

        artistName.textContent = "A song for our little world";

        progressBar.value = 0;

        currentTimeText.textContent = "0:00";

        durationText.textContent = "0:00";

    } else if (wasPlaying) {

        audio.pause();

        currentSong = -1;

        playSong(Math.min(index, songs.length - 1));

    } else if (index < currentSong) {

        currentSong--;

    }

    renderPlaylist();

}


// ========================================
// 14. AUTOMATIC NEXT SONG
// ========================================

audio.addEventListener("ended", () => {

    if (songs.length > 0) {

        playSong((currentSong + 1) % songs.length);

    }

});


// ========================================
// 15. UPDATE PROGRESS
// ========================================

audio.addEventListener("timeupdate", () => {

    if (!Number.isFinite(audio.duration)) return;

    progressBar.value =
        (audio.currentTime / audio.duration) * 100;

    currentTimeText.textContent =
        formatTime(audio.currentTime);

});


// ========================================
// 16. LOAD DURATION
// ========================================

audio.addEventListener("loadedmetadata", () => {

    durationText.textContent = formatTime(audio.duration);

    currentTimeText.textContent = "0:00";

    progressBar.value = 0;

});


// ========================================
// 17. SEEK SONG
// ========================================

progressBar.addEventListener("input", () => {

    if (Number.isFinite(audio.duration)) {

        audio.currentTime =
            (progressBar.value / 100) * audio.duration;

    }

});


// ========================================
// 18. VOLUME CONTROL
// ========================================

audio.volume = 0.7;

volumeBar.addEventListener("input", () => {

    audio.volume = Number(volumeBar.value);

});


// ========================================
// 19. PLAYBACK STATE
// ========================================

audio.addEventListener("pause", () => {

    playButton.textContent = "▶";

    vinyl.classList.remove("spinning");

});

audio.addEventListener("play", () => {

    playButton.textContent = "Ⅱ";

    vinyl.classList.add("spinning");

});


// ========================================
// 20. START MUSIC DATABASE
// ========================================

initializeMusicPlayer();

/* =================================
   PHASE 5 - LOADING SCREEN
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const loader = document.getElementById("romanticLoader");

    if (!loader) return;

    window.addEventListener("load", () => {

        setTimeout(() => {

            loader.classList.add("loader-hidden");

        }, 2500);

    });

});

/* =================================
   PHASE 5 - LOVE LETTER INTERACTION
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const envelope = document.getElementById("envelope");

    const wrapper = document.getElementById("envelopeWrapper");

    const hint = document.getElementById("letterHint");

    const closeButton = document.getElementById("closeLetter");

    if (!envelope || !wrapper) return;

    function openLetter() {

        if (envelope.classList.contains("open")) return;

        envelope.classList.add("open");

        hint.textContent = "A little piece of my heart, just for you ♡";

        closeButton.classList.add("show");

    }

    function closeLetter() {

        envelope.classList.remove("open");

        hint.textContent = "Tap the envelope to open your letter ♡";

        closeButton.classList.remove("show");

    }

    wrapper.addEventListener("click", openLetter);

    closeButton.addEventListener("click", closeLetter);

});

/* =================================
   PHASE 5 - MEMORY LIGHTBOX
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const polaroids = document.querySelectorAll(".polaroid");
    const lightbox = document.getElementById("memoryLightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const closeButton = document.getElementById("lightboxClose");

    if (!lightbox) return;

    polaroids.forEach((polaroid) => {

        polaroid.addEventListener("click", () => {

            const image = polaroid.querySelector("img");
            const caption = polaroid.querySelector(".polaroid-caption");

            lightboxImage.src = image.src;
            lightboxCaption.textContent = caption.textContent;

            lightbox.classList.add("active");

        });

    });

    function closeLightbox() {
        lightbox.classList.remove("active");
    }

    closeButton.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeLightbox();
        }
    });

});

/* =================================
   PHASE 5 - ROMANTIC EFFECTS
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const heartsContainer = document.getElementById("floatingHeartsContainer");
    const burstContainer = document.getElementById("heartBurstContainer");

    if (!heartsContainer || !burstContainer) return;

    // FLOATING HEARTS

    const heartSymbols = ["♡", "♥", "💕", "♡", "❤"];

    function createFloatingHeart() {

        const heart = document.createElement("span");

        heart.className = "floating-heart";
        heart.textContent = heartSymbols[
            Math.floor(Math.random() * heartSymbols.length)
        ];

        heart.style.left = Math.random() * 100 + "vw";
        heart.style.fontSize = (12 + Math.random() * 20) + "px";
        heart.style.animationDuration = (7 + Math.random() * 7) + "s";

        heartsContainer.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 15000);
    }

    // Create hearts periodically

    setInterval(createFloatingHeart, 1200);


    // HEART BURST WHEN CLICKING

    function createHeartBurst(x, y) {

        for (let i = 0; i < 7; i++) {

            const heart = document.createElement("span");

            heart.className = "burst-heart";
            heart.textContent = "♡";

            heart.style.left = x + "px";
            heart.style.top = y + "px";

            const moveX = (Math.random() - 0.5) * 140;
            const moveY = (Math.random() - 0.5) * 140;

            heart.style.setProperty("--move-x", moveX + "px");
            heart.style.setProperty("--move-y", moveY + "px");

            burstContainer.appendChild(heart);

            setTimeout(() => heart.remove(), 1000);
        }
    }


    // SPARKLE WHEN CLICKING

    function createSparkle(x, y) {

        const sparkle = document.createElement("span");

        sparkle.className = "click-sparkle";
        sparkle.textContent = "✦";

        sparkle.style.left = x + "px";
        sparkle.style.top = y + "px";

        burstContainer.appendChild(sparkle);

        setTimeout(() => sparkle.remove(), 800);
    }


    // Listen for clicks

    document.addEventListener("click", (event) => {

        // Ignore clicks on music controls
        if (event.target.closest("#audioPlayer, #playButton, #nextButton, #previousButton")) {
            return;
        }

        createHeartBurst(event.clientX, event.clientY);
        createSparkle(event.clientX, event.clientY);

    });

});

/* REASONS WHY I LOVE YOU */

document.addEventListener("DOMContentLoaded", () => {

    const reasons = [
        "Because you solid dan mantap .",
        "Because you make ordinary moments feel special.",
        "Because I can be myself when I am with you.",
        "Because your happiness means so much to me.",
        "Because you make my world feel warmer.",
        "Because I love the way you laugh.",
        "Because you are my favourite person to talk to.",
        "Because every moment with you is worth remembering.",
        "Because I never get tired of choosing you.",
        "Because you make me want to become a better person.",
        "Because you are special in ways words cannot explain.",
        "Because even a simple message from you makes me smile.",
        "Because I am grateful to have you in my life.",
        "Because you make my heart feel at home.",
        "Because if I could choose again, I would still choose you."
    ];

    const button = document.getElementById("reasonButton");
    const card = document.getElementById("reasonCard");
    const text = document.getElementById("reasonText");
    const counter = document.getElementById("reasonCounter");

    if (!button || !card || !text) return;

    let usedReasons = [];
    let count = 0;

    button.addEventListener("click", () => {

        if (usedReasons.length === reasons.length) {
            usedReasons = [];
        }

        let available = reasons
            .map((reason, index) => index)
            .filter(index => !usedReasons.includes(index));

        const randomIndex = available[
            Math.floor(Math.random() * available.length)
        ];

        usedReasons.push(randomIndex);
        count++;

        card.classList.add("changing");

        setTimeout(() => {
            text.textContent = reasons[randomIndex];
            counter.textContent = `Reason ${count} — and there are many more ♡`;

            card.classList.remove("changing");
        }, 300);

    });

});

/* =================================
   FEATURE 2 - TIMELINE ANIMATION
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const timelineItems = document.querySelectorAll(".timeline-item");

    if (!("IntersectionObserver" in window)) {
        timelineItems.forEach(item => item.classList.add("timeline-visible"));
        return;
    }

    const timelineObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("timeline-visible");
                timelineObserver.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    timelineItems.forEach(item => {
        item.classList.add("timeline-hidden");
        timelineObserver.observe(item);
    });

});

/* =================================
   FEATURE 3 - OPEN WHEN LETTERS
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const popup = document.getElementById("whenLetterPopup");
    const title = document.getElementById("whenLetterTitle");
    const message = document.getElementById("whenLetterMessage");
    const close = document.getElementById("whenClose");

    if (!popup || !close) return;

    const letters = {

        sad: {
            title: "For My Love ♡",
            message: `Hey Cayangg,

I know sometimes life gets difficult and everything feels a little too heavy.

But please remember that you don't have to be strong all the time.

It's okay to cry, it's okay to rest and it's okay to have bad days.

I wish I could be beside you right now, holding your hand and reminding you that everything will be okay.

You are loved, appreciated and precious to me.

I love you, sentiasa. ♡`
        },

        miss: {
            title: "Rindu ke ? ♡",
            message: `Hello my favourite person,

If you're reading this because you miss me, I just want you to know that I miss you too.

Even when we're not together, you're always somewhere in my thoughts.

I wish I could teleport to you right now and give you the biggest hug.

Until we meet again, remember that my heart is always with you.

I love you sentiasa, Cayangg. ♡`
        },

        hug: {
            title: "A Big Hug For You ♡",
            message: `Come here, my love.

Imagine me wrapping my arms around you right now.

No worries, no stress, no overthinking.

Just you and me.

I hope this little letter makes you feel a little warmer.

If I could give you one thing right now, it would be a hug that lasts forever.

Sending you all my love. ♡`
        },

        sleep: {
            title: "Goodnight, Cayangg ♡",
            message: `Hey sleepyhead,

I hope you had a good day today.

Whatever happened, leave your worries behind for tonight.

Close your eyes, take a deep breath and get some rest.

I hope you have the sweetest dreams.

And if I appear in one of them, don't forget to say hello.

Goodnight, my favourite person.

Sweet dreams. ♡`
        },

        doubt: {
            title: "You Are Amazing ♡",
            message: `Listen to me, my love.

Never underestimate yourself.

You are capable of so many beautiful things.

I see your effort, your kindness and all the little things that make you special.

You don't need to be perfect to be amazing.

I am proud of you, even on the days when you aren't proud of yourself.

Please never forget how special you are to me.

I believe in you. Always. ♡`
        }

    };

    document.querySelectorAll(".when-letter").forEach(button => {

        button.addEventListener("click", () => {

            const letter = letters[button.dataset.letter];

            if (!letter) return;

            title.textContent = letter.title;
            message.textContent = letter.message;

            popup.classList.add("active");

        });

    });

    function closeLetterPopup() {
        popup.classList.remove("active");
    }

    close.addEventListener("click", closeLetterPopup);

    popup.addEventListener("click", (event) => {
        if (event.target === popup) {
            closeLetterPopup();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeLetterPopup();
        }
    });

});

/* =================================
   FEATURE 4 - LOVE QUIZ
================================= */

document.addEventListener("DOMContentLoaded", () => {

    const questions = [

        {
            question: "What is my favourite thing about you?",
            options: [
                "Baran anda",
                "Awak makeup",
                "Passion awak dan Independent awak",
                "Everything about you"
            ],
            answer: 3
        },

        {
            question: "What do I love doing with you?",
            options: [
                "Watching movies",
                "Going out together",
                "Makan sukiya dan hunting makanan",
                "All of the above"
            ],
            answer: 3
        },

        {
            question: "What makes me happiest?",
            options: [
                "Playing games",
                "Seeing you happy",
                "Cooking",
                "Sleeping"
            ],
            answer: 1
        },

        {
            question: "What will I always choose?",
            options: [
                "Money",
                "Food",
                "You",
                "Sleep"
            ],
            answer: 2
        },

        {
            question: "How long do I want to stay with you?",
            options: [
                "One month",
                "One year",
                "Forever",
                "Until tomorrow"
            ],
            answer: 2
        }

    ];

    const container = document.getElementById("quizContainer");
    const result = document.getElementById("quizResult");

    if (!container || !result) return;

    const questionText = document.getElementById("quizQuestion");
    const optionsBox = document.getElementById("quizOptions");
    const progress = document.getElementById("quizProgress");
    const scoreText = document.getElementById("quizScore");
    const progressFill = document.getElementById("quizProgressFill");
    const feedback = document.getElementById("quizFeedback");
    const nextButton = document.getElementById("quizNext");

    const resultTitle = document.getElementById("quizResultTitle");
    const resultMessage = document.getElementById("quizResultMessage");
    const finalScore = document.getElementById("quizFinalScore");

    let currentQuestion = 0;
    let score = 0;
    let answered = false;

    function loadQuestion() {

        answered = false;

        const current = questions[currentQuestion];

        questionText.textContent = current.question;
        optionsBox.innerHTML = "";
        feedback.textContent = "";

        progress.textContent =
            `QUESTION ${currentQuestion + 1} OF ${questions.length}`;

        scoreText.textContent = `♡ ${score}`;

        progressFill.style.width =
            `${((currentQuestion + 1) / questions.length) * 100}%`;

        nextButton.disabled = true;

        current.options.forEach((option, index) => {

            const button = document.createElement("button");

            button.className = "quiz-option";
            button.textContent = option;

            button.addEventListener("click", () => {

                if (answered) return;

                answered = true;

                const correct = index === current.answer;

                if (correct) {
                    score++;
                    button.classList.add("correct");
                    feedback.textContent = "That's right, my love! ♡";
                } else {
                    button.classList.add("wrong");

                    optionsBox.children[current.answer]
                        .classList.add("correct");

                    feedback.textContent =
                        "Not quite, but I'll always love you anyway. ♡";
                }

                scoreText.textContent = `♡ ${score}`;

                Array.from(optionsBox.children).forEach(optionButton => {
                    optionButton.disabled = true;
                });

                nextButton.disabled = false;

            });

            optionsBox.appendChild(button);

        });

        nextButton.textContent =
            currentQuestion === questions.length - 1
                ? "See My Message ♡"
                : "Next Question ♡";
    }

    function showResult() {

        container.style.display = "none";
        result.classList.add("show");

        resultTitle.textContent = "You're My Favourite Person ♡";

        resultMessage.textContent =
            "Whether you got every answer right or not, " +
            "you will always be my favourite person. " +
            "This little quiz could never measure how much I love you.";

        finalScore.textContent =
            `${score} / ${questions.length} Correct ♡`;

    }

    nextButton.addEventListener("click", () => {

        if (!answered) return;

        currentQuestion++;

        if (currentQuestion < questions.length) {
            loadQuestion();
        } else {
            showResult();
        }

    });

    document.getElementById("quizRestart")
        .addEventListener("click", () => {

            currentQuestion = 0;
            score = 0;

            result.classList.remove("show");
            container.style.display = "block";

            loadQuestion();

        });

    loadQuestion();

});

// BIRTHDAY COUNTDOWN

// TUKAR TARIKH INI KEPADA TARIKH BIRTHDAY DIA
// Format: YYYY-MM-DD
const birthdayDate = "2026-12-16";

const birthdayTarget = new Date(
    birthdayDate + "T00:00:00"
).getTime();

function updateBirthdayCountdown() {

    const now = new Date().getTime();
    const distance = birthdayTarget - now;

    const countdownContainer =
        document.getElementById("countdownContainer");

    const birthdayMessage =
        document.getElementById("birthdayMessage");

    if (distance <= 0) {
        countdownContainer.style.display = "none";
        birthdayMessage.classList.add("show");
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((distance / (1000 * 60)) % 60);
    const seconds = Math.floor((distance / 1000) % 60);

    document.getElementById("countDays").textContent =
        String(days).padStart(2, "0");

    document.getElementById("countHours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("countMinutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("countSeconds").textContent =
        String(seconds).padStart(2, "0");
}

updateBirthdayCountdown();
setInterval(updateBirthdayCountdown, 1000);


/* SECRET BIRTHDAY MESSAGE */

document.addEventListener("DOMContentLoaded", function () {

    const secretPassword = "sukiya";

    const passwordInput = document.getElementById("secretPassword");
    const unlockButton = document.getElementById("unlockButton");
    const secretError = document.getElementById("secretError");
    const secretLetter = document.getElementById("secretLetter");
    const secretLockBox = document.getElementById("secretLockBox");

    if (!passwordInput || !unlockButton || !secretLetter) {
        console.error("Secret Message HTML elements not found!");
        return;
    }

    function unlockSecretMessage() {

        const enteredPassword = passwordInput.value.trim();

        if (enteredPassword.toLowerCase() === secretPassword.toLowerCase()) {

            secretLetter.classList.add("show");
            secretLockBox.style.display = "none";

        } else {

            secretError.textContent =
                "Oops! Wrong password, my love. Try again ♡";

            passwordInput.value = "";
        }
    }

    unlockButton.addEventListener("click", unlockSecretMessage);

    passwordInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            unlockSecretMessage();
        }
    });

});


/* FEATURE 7 - A VOICE FROM ME */

document.addEventListener("DOMContentLoaded", function () {

    const voiceUpload = document.getElementById("voiceUpload");
    const voiceAudio = document.getElementById("voiceAudio");
    const voicePlayButton = document.getElementById("voicePlayButton");
    const voiceFileName = document.getElementById("voiceFileName");
    const voiceProgress = document.getElementById("voiceProgress");
    const voiceCurrentTime = document.getElementById("voiceCurrentTime");
    const voiceDuration = document.getElementById("voiceDuration");

    if (!voiceUpload || !voiceAudio || !voicePlayButton) {
        console.error("Voice Message elements not found!");
        return;
    }

    let voiceURL = null;

    function formatVoiceTime(time) {
        if (!Number.isFinite(time)) return "0:00";

        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);

        return minutes + ":" + String(seconds).padStart(2, "0");
    }

    voiceUpload.addEventListener("change", function () {

        const file = voiceUpload.files[0];

        if (!file) return;

        if (voiceURL) {
            URL.revokeObjectURL(voiceURL);
        }

        voiceURL = URL.createObjectURL(file);

        voiceAudio.src = voiceURL;
        voiceAudio.load();

        voiceFileName.textContent = file.name;
        voicePlayButton.disabled = false;
        voicePlayButton.textContent = "▶ Play My Voice";

        voiceProgress.value = 0;
        voiceProgress.disabled = true;
        voiceCurrentTime.textContent = "0:00";
        voiceDuration.textContent = "0:00";
    });

    voicePlayButton.addEventListener("click", function () {

        if (!voiceAudio.src) return;

        if (voiceAudio.paused) {

            voiceAudio.play();
            voicePlayButton.textContent = "❚❚ Pause My Voice";

        } else {

            voiceAudio.pause();
            voicePlayButton.textContent = "▶ Play My Voice";

        }
    });

    voiceAudio.addEventListener("loadedmetadata", function () {

        voiceDuration.textContent = formatVoiceTime(voiceAudio.duration);
        voiceProgress.disabled = false;

    });

    voiceAudio.addEventListener("timeupdate", function () {

        if (Number.isFinite(voiceAudio.duration) && voiceAudio.duration > 0) {

            voiceProgress.value =
                (voiceAudio.currentTime / voiceAudio.duration) * 100;

            voiceCurrentTime.textContent =
                formatVoiceTime(voiceAudio.currentTime);

        }
    });

    voiceProgress.addEventListener("input", function () {

        if (Number.isFinite(voiceAudio.duration)) {

            voiceAudio.currentTime =
                (voiceProgress.value / 100) * voiceAudio.duration;

        }
    });

    voiceAudio.addEventListener("ended", function () {

        voicePlayButton.textContent = "▶ Play My Voice";

    });

});

/* FEATURE 8 - INTERACTIVE BIRTHDAY CAKE */

document.addEventListener("DOMContentLoaded", function () {

    const makeWishButton =
        document.getElementById("makeWishButton");

    const cakeSection =
        document.getElementById("birthdayCake");

    const birthdayWishMessage =
        document.getElementById("birthdayWishMessage");

    const confettiContainer =
        document.getElementById("cakeConfettiContainer");

    if (!makeWishButton || !cakeSection) {
        console.error("Birthday Cake elements not found!");
        return;
    }

    function createBirthdayConfetti() {

        const colors = [
            "#d9a77e",
            "#f4c9a8",
            "#fff0df",
            "#b98265",
            "#d8b4a0",
            "#e8c6aa"
        ];

        for (let i = 0; i < 70; i++) {

            const confetti = document.createElement("div");

            confetti.classList.add("cake-confetti");

            confetti.style.left = Math.random() * 100 + "%";

            confetti.style.background =
                colors[Math.floor(Math.random() * colors.length)];

            confetti.style.animationDelay =
                Math.random() * 1.5 + "s";

            confetti.style.animationDuration =
                (2 + Math.random() * 2) + "s";

            confettiContainer.appendChild(confetti);

            setTimeout(function () {
                confetti.remove();
            }, 5000);
        }
    }

    makeWishButton.addEventListener("click", function () {

        cakeSection.classList.add("blown");

        makeWishButton.textContent = "Your Wish Is Sent ♡";

        makeWishButton.disabled = true;

        birthdayWishMessage.classList.add("show");

        createBirthdayConfetti();

    });

});

/* ============================= */
/* FEATURE 9 - GIFT BOX OPENING  */
/* ============================= */

document.addEventListener("DOMContentLoaded", function () {

    const giftBox = document.getElementById("giftBox");
    const openGiftButton = document.getElementById("openGiftButton");
    const giftMessage = document.getElementById("giftMessage");

    if (!giftBox || !openGiftButton || !giftMessage) return;

    openGiftButton.addEventListener("click", function () {

        giftBox.classList.add("opened");

        giftMessage.classList.add("show");

        openGiftButton.textContent = "Your Gift Is Opened ♡";
        openGiftButton.disabled = true;

        openGiftButton.style.opacity = "0.7";
        openGiftButton.style.cursor = "default";

        // Create floating hearts
        for (let i = 0; i < 20; i++) {

            const heart = document.createElement("span");

            heart.innerHTML = "♡";
            heart.style.position = "fixed";
            heart.style.left = Math.random() * 100 + "vw";
            heart.style.bottom = "-30px";
            heart.style.fontSize = (15 + Math.random() * 20) + "px";
            heart.style.color = "#b77b75";
            heart.style.pointerEvents = "none";
            heart.style.zIndex = "9999";
            heart.style.transition = "transform 3s ease, opacity 3s ease";

            document.body.appendChild(heart);

            requestAnimationFrame(() => {
                heart.style.transform =
                    `translateY(-${window.innerHeight + 100}px)`;
                heart.style.opacity = "0";
            });

            setTimeout(() => {
                heart.remove();
            }, 3200);
        }

    });

});

/* ============================= */
/* FEATURE 10 - BUCKET LIST SAVE */
/* ============================= */

document.addEventListener("DOMContentLoaded", function () {

    const bucketItems = document.querySelectorAll(
        "#futureBucketList .bucket-item input"
    );

    const savedBucketList = JSON.parse(
        localStorage.getItem("ourFutureBucketList") || "[]"
    );

    // Restore saved checklist
    bucketItems.forEach((checkbox, index) => {

        checkbox.checked = savedBucketList[index] === true;

        checkbox.addEventListener("change", function () {

            const currentState = Array.from(bucketItems).map(
                item => item.checked
            );

            localStorage.setItem(
                "ourFutureBucketList",
                JSON.stringify(currentState)
            );

        });

    });

});

/* ================================= */
/* FEATURE 11 - CINEMATIC SLIDESHOW  */
/* ================================= */

document.addEventListener("DOMContentLoaded", function () {

    const slides = document.querySelectorAll(
        "#ourSlideshow .slide"
    );

    const nextButton = document.getElementById("nextSlide");
    const previousButton = document.getElementById("previousSlide");
    const slideCounter = document.getElementById("slideCounter");

    if (!slides.length || !nextButton || !previousButton || !slideCounter) {
        return;
    }

    let currentSlide = 0;
    let slideshowTimer;

    const slideDuration = 5000;

    function stopAllVideos() {
        slides.forEach(slide => {
            const video = slide.querySelector("video");

            if (video) {
                video.pause();
                video.currentTime = 0;
            }
        });
    }

    function showSlide(index) {

        stopAllVideos();

        slides.forEach(slide => {
            slide.classList.remove("active");
        });

        currentSlide = (index + slides.length) % slides.length;

        slides[currentSlide].classList.add("active");

        slideCounter.textContent =
            `${currentSlide + 1} / ${slides.length}`;

        clearInterval(slideshowTimer);

        const currentVideo =
            slides[currentSlide].querySelector("video");

        if (currentVideo) {
            // Video slides wait for the user to press play.
            // Resume automatic slideshow after video ends.
            currentVideo.onended = function () {
                showSlide(currentSlide + 1);
            };
        } else {
            startAutoSlide();
        }
    }

    function startAutoSlide() {
        clearInterval(slideshowTimer);

        slideshowTimer = setInterval(() => {
            showSlide(currentSlide + 1);
        }, slideDuration);
    }

    nextButton.addEventListener("click", function () {
        showSlide(currentSlide + 1);
    });

    previousButton.addEventListener("click", function () {
        showSlide(currentSlide - 1);
    });

    // Pause automatic slideshow while a video is playing.
    slides.forEach(slide => {

        const video = slide.querySelector("video");

        if (video) {

            video.addEventListener("play", function () {
                clearInterval(slideshowTimer);
            });

            video.addEventListener("pause", function () {
                if (slides[currentSlide].contains(video) &&
                    !video.ended) {
                    startAutoSlide();
                }
            });

        }

    });

    showSlide(0);

});
