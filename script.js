// script.js

// الأصوات

let correctSound =
new Audio(
"https://www.soundjay.com/buttons/sounds/button-3.mp3"
);

let startSound =
new Audio(
"https://www.soundjay.com/buttons/sounds/button-09.mp3"
);

let endSound =
new Audio(
"https://www.soundjay.com/buttons/sounds/beep-10.mp3"
);

// البيانات

let movies = [];

let players = [];

let currentActor = 0;

let gameMode = "friends";

// الفرق

let team1 = 0;
let team2 = 0;

let currentTeam = 1;

// المؤقت

let timer;
let startTime;
let alerted = false;

// تحميل الأفلام

fetch("movies.json")
.then(res => res.json())
.then(data=>{

    movies =
    [...new Set(data.movies)];

    shuffleMovies();

    updateMoviesLeft();
});

// خلط الأفلام

function shuffleMovies(){

    movies =
    movies.sort(()=>
    Math.random()-0.5);
}

// تحديث المتبقي

function updateMoviesLeft(){

    document.getElementById("left")
    .innerText =
    movies.length;
}

// اختيار الوضع

function selectMode(mode){

    gameMode = mode;

    document.getElementById(
    "startScreen"
    ).style.display =
    "none";

    // قراءة الأسماء

    let names =
    document.getElementById(
    "playersInput"
    ).value
    .trim()
    .split("\n")
    .filter(n=>n.trim()!="");

    players =
    names.map(name=>({
        name:name,
        score:0
    }));

    // مود الفرق

    if(mode === "teams"){

        document.getElementById(
        "teamsArea"
        ).style.display =
        "flex";

        document.getElementById(
        "playersArea"
        ).style.display =
        "none";

        document.getElementById(
        "currentMode"
        ).innerText =
        "🏆 فريقين";
    }

    // مود الصحاب

    else{

        document.getElementById(
        "teamsArea"
        ).style.display =
        "none";

        document.getElementById(
        "playersArea"
        ).style.display =
        "grid";

        createPlayers();

        document.getElementById(
        "currentMode"
        ).innerText =
        "👥 شلة صحاب";
    }

    updateActor();
}

// إنشاء اللاعبين

function createPlayers(){

    let area =
    document.getElementById(
    "playersArea"
    );

    area.innerHTML = "";

    players.forEach((p,index)=>{

        area.innerHTML += `

        <div class="playerCard"
        id="player${index}">

            <div class="playerName">

                ${p.name}

            </div>

            <div class="playerScore"
            id="score${index}">

                0

            </div>

        </div>

        `;
    });
}

// تحديث اللاعب الحالي

function updateActor(){

    if(gameMode !== "friends")
    return;

    document.querySelectorAll(
    ".playerCard"
    ).forEach(card=>{

        card.classList.remove(
        "active"
        );
    });

    let active =
    document.getElementById(
    "player"+currentActor
    );

    if(active){

        active.classList.add(
        "active"
        );
    }

    document.getElementById(
    "actorName"
    ).innerHTML =

    `🎭 الدور على:
    ${players[currentActor].name}`;
}

// عرض فيلم

function showMovie(){

    if(movies.length===0){

        document.getElementById(
        "movie"
        ).innerText =
        "🎉 خلصت الأفلام";

        return;
    }

    let random =
    Math.floor(
    Math.random()*movies.length
    );

    let movie =
    movies[random];

    movies.splice(random,1);

    updateMoviesLeft();

    let movieDiv =
    document.getElementById(
    "movie"
    );

    movieDiv.style.animation =
    "none";

    void movieDiv.offsetWidth;

    movieDiv.style.animation =
    "movieAnim 0.5s";

    movieDiv.innerText =
    movie;
}

// بدء الجولة

function startRound(){

    startSound.play();

    clearInterval(timer);

    document.getElementById(
    "movie"
    ).innerText =
    "🎭 مثّل الفيلم";

    startTime =
    Date.now();

    alerted = false;

    timer =
    setInterval(()=>{

        let elapsed =
        Math.floor(
        (Date.now()-startTime)/1000
        );

        let remain =
        90 - elapsed;

        document.getElementById(
        "time"
        ).innerText =
        remain;

        // الدائرة

        let circumference =
        471;

        let offset =
        circumference -
        (remain/90)
        * circumference;

        document.getElementById(
        "progress"
        ).style.strokeDashoffset =
        offset;

        // اهتزاز 60

        if(elapsed>=60 &&
        !alerted){

            navigator.vibrate?.(
            [200,100,200]
            );

            alerted = true;
        }

        // انتهاء

        if(remain<=0){

            clearInterval(timer);

            endSound.play();

            navigator.vibrate?.(
            [300,200,300]
            );

            wrongAnswer();
        }

    },200);
}

// صح

function correct(){

    clearInterval(timer);

    correctSound.play();

    // مود الفرق

    if(gameMode==="teams"){

        let elapsed =
        Math.floor(
        (Date.now()-startTime)/1000
        );

        let points =
        elapsed<=60 ? 2 : 1;

        if(currentTeam===1){

            team1 += points;

        }else{

            team2 += points;
        }

        updateTeams();

        switchTeam();

        showMovie();
    }

    // مود الصحاب

    else{

        showGuesserModal();
    }
}

// غلط

function wrongAnswer(){

    clearInterval(timer);

    // مود الصحاب

    if(gameMode==="friends"){

        players[currentActor]
        .score++;

        updatePlayers();

        nextActor();

        showMovie();
    }

    // مود الفرق

    else{

        switchTeam();

        showMovie();
    }
}

// تحديث اللاعبين

function updatePlayers(){

    players.forEach((p,index)=>{

        document.getElementById(
        "score"+index
        ).innerText =
        p.score;
    });
}

// اللاعب التالي

function nextActor(){

    currentActor++;

    if(currentActor>=players.length){

        currentActor=0;
    }

    updateActor();
}

// نافذة التخمين

function showGuesserModal(){

    let modal =
    document.getElementById(
    "guesserModal"
    );

    let buttons =
    document.getElementById(
    "guesserButtons"
    );

    buttons.innerHTML = "";

    players.forEach((p,index)=>{

        if(index===currentActor)
        return;

        buttons.innerHTML += `

        <button
        class="guessBtn"
        onclick="givePoint(${index})">

            ${p.name}

        </button>

        `;
    });

    buttons.innerHTML += `

    <button
    class="guessBtn"
    style="background:#ff9800"
    onclick="wrongAnswer()">

        ❌ محدش عرف

    </button>

    `;

    modal.style.display =
    "flex";
}

// إعطاء نقطة

function givePoint(index){

    players[index].score++;

    updatePlayers();

    closeGuesser();

    nextActor();

    showMovie();
}

// غلق النافذة

function closeGuesser(){

    document.getElementById(
    "guesserModal"
    ).style.display =
    "none";
}

// تحديث الفرق

function updateTeams(){

    document.getElementById(
    "team1Score"
    ).innerText =
    team1;

    document.getElementById(
    "team2Score"
    ).innerText =
    team2;
}

// تبديل الفرق

function switchTeam(){

    currentTeam =
    currentTeam===1 ? 2 : 1;

    document.getElementById(
    "team1"
    ).classList.toggle(
    "activeTeam",
    currentTeam===1
    );

    document.getElementById(
    "team2"
    ).classList.toggle(
    "activeTeam",
    currentTeam===2
    );
}

// عدّي

function skipMovie(){

    showMovie();
}

// إنهاء

function finishGame(){

    let winner = "";

    // مود الصحاب

    if(gameMode==="friends"){

        let best =
        players.reduce((a,b)=>
        a.score>b.score ? a:b
        );

        winner =
        `🏆 الفائز:
        ${best.name}`;
    }

    // مود الفرق

    else{

        if(team1>team2){

            winner =
            "🏆 فريق 1 فاز";

        }else if(team2>team1){

            winner =
            "🏆 فريق 2 فاز";

        }else{

            winner =
            "🤝 تعادل";
        }
    }

    document.getElementById(
    "winnerText"
    ).innerText =
    winner;

    document.getElementById(
    "winnerScreen"
    ).style.display =
    "flex";
}