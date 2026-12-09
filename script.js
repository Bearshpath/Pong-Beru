// we will use queryselector which is sort of same as getelemendtbyid or class
// this is much more flexible like you can select .class #id or h1 
// it selects the first one 

const gameBoard = document.querySelector("#gameBoard");
const ctx = gameBoard.getContext("2d");
const scoreText = document.querySelector("#scoreText");
const resetBtn = document.querySelector("#resetBtn");

const gameWidth = gameBoard.width;
const gameHeight = gameBoard.height;

// defining the attribute through css and in html are two different thing 
// for simplicity its best to define it in html only if you want to store those attributes

const boardBackground = "forestgreen";

const paddle1Color = "lightblue"; //first player color
const paddle2Color = "red"; //second player color 

const paddleBorder = "black"; 

const ballColor = "yellow";
const ballBorder = "black";
const ballRadius = 10;

const paddleSpeed = 5;
let intervalID;
let ballspeed = 1.5;

let ballX = gameWidth / 2;
let ballY = gameHeight / 2;

let ballXDirection = 0;
let ballYDirection = 0;

let player1Score = 0;
let player2Score = 0;

let paddle1 = {
    width: 25,
    height: 100,
    x: 0,
    y: 0,
};
//paddle1 is an object that has width and height properties 
//we are assuming the origin to be at the left top corner of the gamebox 
// in canvas downward is +y axis and right is +x
// in canvas it chooses top left corner by default 

let paddle2 = {
    width: 25,
    height: 100,
    x: gameWidth - 25,
    y: gameWidth - 100,
};

//gameBoard.style.background = "#565964";

//ctx.fill() arguments
// x	  -  Horizontal position of the top-left corner
// y	  -  Vertical position of the top-left corner
// width  -  How wide the rectangle is
// height -  How tall the rectangle is

//e.key returns a string of what you pressed like "Enter"
/*
there are two ways 
key.w = true ... creates a new boolean variable without need of declaration
but it's a general event so 
e.key .. extracts what key was pressed from the event e and returns a string value
like "Enter" or "w"
key[e.key] = true
we cannot do like key.e.key as that will confuse javascript

*/

// const keys = {}; creates an empty JavaScript Object.
// just like how we created paddles object with height width and all 

const keys = {}; 


window.addEventListener("keydown", (e) => {
    keys[e.key] = true;
}); 

//while still holding w player holds arrow up key 
//so the keys object has w: true, ArrowUp: true
//so now we can handle multiple inputs 

window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
})

// after a key pressed down that event object variable "event" will be passed down to movePaddles function only
// this variable will be accessible to only this function movePaddles

resetBtn.addEventListener("click", resetGame);

gameStart();


function gameStart(){
    createBall();
    updateScore();
    nextTick(); 
};

// setTimeout executes a function after a set time and also returns a value ..that is ID
function nextTick(){
    intervalID = setTimeout(() => {
        //this is an arrow function ..no need to define
        clearBoard();
        movePaddles();
        drawPaddles();
        moveBall();
        checkCollision();
        drawBall(ballX, ballY);
        nextTick();
    }, 10);
};

function clearBoard(){
    ctx.fillStyle = boardBackground;
    ctx.fillRect(0, 0, gameWidth, gameHeight); 
};


/* 
we have to understand one concept here 
we are updating the game or refreshing the game at every 10ms 
what it means is 10ms per frame like in a flipbook
or
100 frames per second 
*/

function movePaddles(){
    //this function has the event variable from EventListener
    // this function will run at every frame 
    /*
    so the amount of distance we will move the paddles here will be the 
    speed of the paddle
    basically how much it moved per frame so it's distance per frame here 
    speed = distance moved per frame 
    */
   //so we will move paddleSpeed here

   //these are the stuff that will happen per frame
   
    let v1 = 0;
    if (keys["w"]) v1 = -paddleSpeed; // up is -y
    if (keys["s"]) v1 = paddleSpeed; // down is +y
    paddle1.y = paddle1.y + v1;

    if(paddle1.y < 0){
        paddle1.y = 0;
    }

    if(paddle1.y > gameHeight - paddle1.height){
        paddle1.y = gameHeight - paddle1.height;
    }


    let v2 = 0;
    if(keys["ArrowUp"]) v2 = -paddleSpeed;
    if(keys["ArrowDown"]) v2 = paddleSpeed;

    paddle2.y = paddle2.y + v2; 

    if(paddle2.y < 0){
        paddle2.y = 0;
    }

    if(paddle2.y > gameHeight - paddle2.height){
        paddle2.y = gameHeight - paddle2.height;
    }
    
    //Note : any event by the player is stored inside object "keys"
    //       so there is no need of the variable "event" in this function 
    //       the function is not using the event variable 
    //       we can even remove the variable 'event' from this function
};


function resetGame(){
    player1Score = 0;
    player2Score = 0;
    updateScore();

    paddle1 = {
        width: 25,
        height: 100,
        x: 0,
        y: 0,
    };

    paddle2 = {
        width: 25,
        height: 100,
        x: gameWidth - 25,
        y: gameWidth - 100,
    };
    createBall();

};

function drawPaddles(){
    ctx.strokeStyle = paddleBorder;

    ctx.fillStyle = paddle1Color;
    ctx.fillRect(paddle1.x, paddle1.y, paddle1.width, paddle1.height);

    //now to draw borders
    ctx.strokeRect(paddle1.x, paddle1.y, paddle1.width, paddle1.height);

    ctx.fillStyle = paddle2Color;
    ctx.fillRect(paddle2.x, paddle2.y, paddle2.width, paddle2.height);

    //now to draw borders
    ctx.strokeRect(paddle2.x, paddle2.y, paddle2.width, paddle2.height);

};

// Math.random() generates a random decimal between 0 (inclusive) 
// and 1 (exclusive), such as 0.42 or 0.87.



function createBall(){
    /*
    we want this function to be executed whenever the game starts or someone scores

    first we need to define a random direction where ball is suppose to go 
    
    first coin flip

    
    if(Math.round(Math.random()) == 1) { //generates a random number either 0 or 1
        
        ballXDirection = 1;

    } else {
        ballXDirection = -1;
    }

    //second coin flip 
    if(Math.round(Math.random()) == 1) { //generates a random number either 0 or 1
        
        ballYDirection = 1;

    } else {
        ballYDirection = -1;
    }
    

    doing through ternary operator easy it out 
    */

    /*
    but we are doing it better

    in one frame ball will move by 'ballspeed' at an angle theta 
    the ball coordinates will be bsCos(thetha), bsSin(thetha) where bs is ballspeed
    thetha will decide the y direction ..thetha is + or - 
    for the x direction ..in the given range the cos is always positive 
    */

    let side = Math.round(Math.random()) == 1? 1:-1;
    let angle = Math.random() * Math.PI/2 - Math.PI/4;  
    //now the range is from -pi/4 to pi/4

    ballXDirection = Math.cos(angle) * side; // if + means right side - means left
    ballYDirection = Math.sin(angle);


    // ballXDirection = Math.round(Math.random()) == 1? 1:-1;
    // ballYDirection = Math.round(Math.random()) == 1? 1:-1;


    //resetting the ball to center
    ballX = gameWidth/2;
    ballY = gameHeight/2;
    
    //now obv we have to draw the ball as well
    drawBall();
};
function moveBall(){
    ballX = ballX + ballspeed * ballXDirection;
    ballY = ballY + ballspeed * ballYDirection;
};
function drawBall(){
    ctx.fillStyle = ballColor;
    ctx.strokeStyle = ballBorder;
    ctx.lineWidth = 2;   // thickness of stroke
    ctx.beginPath();   //starting a new drawing

    ctx.arc(ballX, ballY, ballRadius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.fill();
    /*
    x,y         x,y coordinate of center of circle
    radius
    startAngle  from the +x axis (like for semicircle it would be 0) 
    endAngle    from the +x axis (like for semicircle it would be pi)
    */
};
function checkCollision(){
    //gameboard top collision
    if (ballY < ballRadius){
        ballYDirection = -ballYDirection;
    }
    // bottom collision
    if (ballY > gameHeight - ballRadius){
        ballYDirection = -ballYDirection;
    }
    //gameboard left edge handelling
    if (ballX < -2 *ballRadius){
        player2Score += 1;
        updateScore();
        createBall();
    }
    //gameboard right edge handelling
    if (ballX > gameWidth + 2 * ballRadius){
        player1Score += 1;
        updateScore();
        createBall();
    }

    //ball collision with paddle
    if (ballX < ballRadius + paddle1.width && 
        ballX > -ballRadius && 
        ballY < paddle1.y + paddle1.height + ballRadius && 
        ballY + ballRadius > paddle1.y){

        let overlappingX = paddle1.width - (ballX - ballRadius);
        let overlappingY;
        if(ballY < paddle1.y + paddle1.height/2){
            overlappingY = (ballY + ballRadius) - paddle1.y;
        }
        else{
            overlappingY = (paddle1.y + paddle1.height) - (ballY - ballRadius);
        }

        //we will use absolute function to force the direction of the ball in desired direction
        
        if (overlappingX < overlappingY){
            //snapping into place
            ballX = paddle1.width + ballRadius;
            //it was going in - direction so now its positive 
            ballXDirection = Math.abs(ballXDirection);
        }
        else{
            //means it hitting either upper paddle edge or lower
            //for upper y collisions
            if (ballY < paddle1.y + paddle1.height/2){
                ballY = paddle1.y - ballRadius;
                //when it hits the top or bottom edge it will go to the left so '-'
                ballYDirection = -Math.abs(ballYDirection);
            }
            else {
                ballY = paddle1.y + paddle1.height + ballRadius;
                ballYDirection = Math.abs(ballYDirection);
            }
        }
    }

    if (ballX > gameWidth - (ballRadius + paddle2.width) && 
        ballX < gameWidth + ballRadius && 
        ballY < paddle2.y + paddle2.height + ballRadius && 
        ballY + ballRadius > paddle2.y){

        let overlappingX = paddle2.width - ((gameWidth-ballX) - ballRadius);
        let overlappingY;
        if(ballY < paddle2.y + paddle2.height/2){
            overlappingY = (ballY + ballRadius) - paddle2.y;
        }
        else{
            overlappingY = (paddle2.y + paddle2.height) - (ballY - ballRadius);
        }

        //we will use absolute function to force the direction of the ball in desired direction
        
        if (overlappingX < overlappingY){
            //snapping into place
            ballX = gameWidth - (ballRadius + paddle2.width);
            //it was going in - direction so now its positive 
            ballXDirection = -Math.abs(ballXDirection); //now it goes to left side
        }
        else{
            //means it hitting either upper paddle edge or lower
            //for upper y collisions
            if (ballY < paddle2.y + paddle2.height/2){
                ballY = paddle2.y - ballRadius;
                ballYDirection = -Math.abs(ballYDirection); // this time it's +ve
            }
            else {
                ballY = paddle2.y + paddle2.height + ballRadius;
                ballYDirection = Math.abs(ballYDirection);
            }
        }

        /*
        When the ball hits the front face of paddle1, its horizontal
        penetration past the front edge (overlappingX) is smaller than its
        vertical distance past the top edge (overlappingY).
        so below block is already handlling the horizontal collision 
        removing the old if block
        */ 
    }

    
    /*
    there is an "overlapping" method to work with collisions 
    so basically, the ball cannot hit perfectly where you want it to be 
    like for example for x direction in nth frame the ball is 1px away from the paddle edge
    in the next frame the ball is supposed to move 2 px so ball will go inside the paddle
    and now we want this overlapping length so that we can write in our if statement with 
    < and > operators 
    */
    //so for the edge we will decide if we want to reverse x direction or y direction

};

function updateScore(){
    //here we will learn a way to add variables in strings 
    // use `` not ''
    // let name = "siddartha";
    // console.log(`Hello, ${name} how are you doing`);

    scoreText.textContent = `${player1Score} : ${player2Score}`; //we are changing the string to something else

};

