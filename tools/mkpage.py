import sys,os
def page(folder,title,desc,pad,hint):
    os.makedirs(folder,exist_ok=True)
    open(f"{folder}/index.html","w").write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#7753f5">
<meta name="description" content="{desc}">
<title>{title} | Kitty Arcade</title>
<link rel="stylesheet" href="../classic/classic.css">
</head>
<body>
<div class="app">
<nav><a class="back" href="../index.html#classic">&larr; Kitty Arcade</a><button type="button" data-sfx-toggle></button></nav>
<h1>{title}</h1>
<div class="hud"><span>Score <b id="score">0</b></span><span>Best <b id="best">0</b></span><span id="info"></span><button type="button" class="pausebtn" id="pause">Pause</button></div>
<div class="stage"><canvas id="game" aria-label="{title} game board"></canvas><div class="overlay" id="overlay"></div></div>
{pad}
<p class="hint">{hint}</p>
</div>
<script src="../assets/sfx.js"></script>
<script src="../classic/classic.js"></script>
<script src="game.js"></script>
</body>
</html>
''')
P=lambda *b:'<div class="pad touchonly" data-nosfx>'+''.join(f'<button type="button" data-k="{k}" aria-label="{a}">{l}</button>' for k,l,a in b)+'</div>'
page("classic-yarn","Yarn Breaker","Bounce the yarn ball and break all the bricks.","","Drag on the board or use the arrow keys. Tap or press Space to launch. P to pause.")
page("classic-pong","Paw Pong","Paddle battle against the computer kitty.","","Drag on the board or use the arrow keys. First to 7 wins. P to pause.")
page("classic-blocks","Kitty Blocks","Falling blocks puzzle with kitty blocks.",P(("ArrowLeft","&larr;","Move left"),("ArrowUp","Turn","Rotate"),("ArrowRight","&rarr;","Move right"),("ArrowDown","&darr;","Soft drop"),(" ","Drop","Hard drop")),"Swipe left/right to move, tap to turn, swipe down to drop. Keys: arrows, Up to turn, Space to drop, P to pause.")
page("classic-invaders","Kitty Invaders","Defend the kitchen from waves of mice.",P(("ArrowLeft","&larr;","Move left"),(" ","Fire","Fire"),("ArrowRight","&rarr;","Move right")),"Drag on the board to move (it fires on its own), or use the buttons. Keys: arrows and Space. P to pause.")
page("classic-maze","Maze Cat","Eat the treats and dodge the dogs.",P(("ArrowLeft","&larr;","Left"),("ArrowUp","&uarr;","Up"),("ArrowDown","&darr;","Down"),("ArrowRight","&rarr;","Right")),"Swipe on the board or use the arrows. Eat a fish to chase the dogs. P to pause.")
