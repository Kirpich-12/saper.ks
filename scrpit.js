let size = 10
let tileSize = 40
let bombChance = 0.2
let bombs = []
let gameOver = false
let firstClick = true

function makeBoard() {
    firstClick = true
    gameOver = false
    bombs = []
    $(".board").empty()
    $(".board").css("filter", "none")
    $(".end-overlay").removeClass("show").text("")

    $(".board").css({
        width: size * tileSize + "px"
    })

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            let tile = $("<div class='tile'></div>")
            tile.css({
                width: tileSize + "px",
                height: tileSize + "px",
                fontSize: tileSize * 0.6 + "px"
            })
            tile.attr("data-x", x)
            tile.attr("data-y", y)
            $(".board").append(tile)
        }
    }
}

function getTile(x, y) {
    return $(".tile[data-x='" + x + "'][data-y='" + y + "']")
}

function neighbors(x, y) {
    let list = []
    for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue
            let nx = x + dx
            let ny = y + dy
            if (nx >= 0 && nx < size && ny >= 0 && ny < size)
                list.push(getTile(nx, ny))
        }
    }
    return list
}

function generateBombs(safeX, safeY) {
    bombs = []

    function isSafe(x, y) {
        if (x === safeX && y === safeY) return true
        let safe = false
        neighbors(safeX, safeY).forEach(t => {
            let nx = Number(t.attr("data-x"))
            let ny = Number(t.attr("data-y"))
            if (nx === x && ny === y) safe = true
        })
        return safe
    }

    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            if (isSafe(x, y)) continue
            if (Math.random() < bombChance)
                bombs.push(x + "," + y)
        }
    }
}

function showEndMessage(message) {
    $(".end-overlay").text(message).addClass("show");
    $(".board").css("filter", "blur(4px)");
}

function openTile(tile) {
    if (gameOver) return
    if (tile.hasClass("open") || tile.hasClass("flag")) return

    let x = Number(tile.attr("data-x"))
    let y = Number(tile.attr("data-y"))

    if (firstClick) {
        generateBombs(x, y)
        firstClick = false
    }

    let key = x + "," + y

    if (bombs.includes(key)) {
        tile.addClass("bomb").text("💣")
        gameOver = true
        showEndMessage("💥 Проигрыш!")
        $(".tile").each(function () {
            let tx = $(this).attr("data-x")
            let ty = $(this).attr("data-y")
            if (bombs.includes(tx + "," + ty))
                $(this).addClass("bomb").text("💣")
        })
        return
    }

    let n = 0
    neighbors(x, y).forEach(t => {
        let nx = t.attr("data-x")
        let ny = t.attr("data-y")
        if (bombs.includes(nx + "," + ny)) n++
    })

    tile.addClass("open")

    if (n > 0) {
        tile.text(n)
        checkWin()
        return
    }

    neighbors(x, y).forEach(t => openTile(t))
    checkWin()
}

function checkWin() {
    let ok = true
    $(".tile").each(function () {
        let x = $(this).attr("data-x")
        let y = $(this).attr("data-y")
        let bomb = bombs.includes(x + "," + y)
        if (!bomb && !$(this).hasClass("open")) ok = false
    })
    if (ok) {
        gameOver = true
        showEndMessage("✔ Победа!")
    }
}

$(document).on("click", ".tile", function () {
    openTile($(this))
})

$(document).on("contextmenu", ".tile", function (e) {
    e.preventDefault()
    if (gameOver) return
    let t = $(this)
    if (!t.hasClass("open")) {
        t.toggleClass("flag")
        t.text(t.hasClass("flag") ? "🚩" : "")
    }
})

$(".newGame").on("click", makeBoard)

$("#boardSize").on("input", function () {
    size = Number($(this).val())
    makeBoard()
})

$("#tileSize").on("input", function () {
    tileSize = Number($(this).val())
    makeBoard()
})

$("input[name=diff]").on("change", function () {
    bombChance = Number($(this).val())
    makeBoard()
})

makeBoard()
