var GridStyle = Object.freeze({Square: 0, Hex: 1, VertHex: 2});

function drawGrid(rows, cols, tileSize, style) {
    var graphics = MapEditor.game.add.graphics();
    graphics.lineStyle(1, 0x000022, 0.5);
    var totalWidth = cols * tileSize;
    var totalHeight = rows * tileSize;

    switch(style){
        case GridStyle.Square:
            drawSquareGrid(graphics,totalHeight,totalWidth,tileSize);
            break;
        case GridStyle.Hex:
            drawHexGrid(graphics,totalHeight,totalWidth,tileSize);
            break;
        case GridStyle.VertHex:
            drawVertHexGrid(graphics,totalHeight,totalWidth,tileSize);
            break;
    }

    graphics.endFill();
    return graphics;
}

function drawSquareGrid(graphics, totalHeight, totalWidth, tileSize) {
    for (var x = 0; x <= totalWidth; x += tileSize){
        drawLine(graphics, x, 0, x, totalHeight);
    }
    for (var y = 0; y <= totalHeight; y += tileSize){
        drawLine(graphics, 0, y, totalWidth, y);
    }
}

function drawHexGrid(graphics, totalHeight, totalWidth, tileSize) {
    var hexAngle = tileSize / 3.4641016151;
    var halfTileSize = tileSize / 2;
    var g = totalWidth / (3 * hexAngle);
    var b = totalHeight / halfTileSize;
    for (var col = 0; col < g; col++) {
        var x1 = col * 3 * hexAngle,
            x2 = x1 + hexAngle,
            x3 = x1 + 3 * hexAngle;
        for (var row = 0; row < b; row++) {
            var y1 = row * halfTileSize,
                y2 = y1 + halfTileSize;
            if ((col + row) % 2 != 0) {
                drawLine(graphics, x1, y1, x2, y2);
                drawLine(graphics, x2, y2, x3, y2)
            } else
                drawLine(graphics, x2, y1, x1, y2)
        }
    }
}

function drawVertHexGrid(graphics, totalHeight, totalWidth, tileSize) {
    var halfCellSize = tileSize / 2;
    var yOffset = tileSize / 3.4641016151;
    var colCount = totalWidth / halfCellSize;
    var rowCount = totalHeight / (3 * yOffset);
    for (var row = 0; row < rowCount; row++) {
        var y1 = row * 3 * yOffset,
            y2 = y1 + yOffset,
            y3 = y1 + 3 * yOffset;
        for (var col = 0; col < colCount; col++) {
            var x1 = col * halfCellSize,
                x2 = x1 + halfCellSize;
            if ((row + col) % 2 != 0) {
                drawLine(graphics, x1, y1, x2, y2);
                drawLine(graphics, x2, y2, x2, y3)
            } else
                drawLine(graphics, x1, y2, x2, y1)
        }
    }
}

function drawLine(marker, x1, y1, x2, y2){
    marker.moveTo(x1,y1);
    marker.lineTo(x2,y2);
}