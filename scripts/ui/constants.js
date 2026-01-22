//  Create some icons

var ptrn_solid = [
    '.'
];

var ptrn_empty = [
    '.'
];

var ptrn_arrow = [
    '  22  ',
    ' 2222 ',
    '222222',
    '  22  ',
    '  22  '
];

var ptrn_plus = [
    '2222222',
    '2.....2',
    '2..2..2',
    '2.222.2',
    '2..2..2',
    '2.....2',
    '2222222'
];

var ptrn_minus = [
    '2222222',
    '2.....2',
    '2.....2',
    '2.222.2',
    '2.....2',
    '2.....2',
    '2222222'
];

var ptrn_openDoor = [
    '........',
    '........',
    '2......2',
    '22....22',
    '22....22',
    '2......2',
    '........',
    '........'
];

var ptrn_closedDoor = [
    '........',
    '........',
    '2......2',
    '22222222',
    '22222222',
    '2......2',
    '........',
    '........'
];

var ptrn_disk = [
    'DDDDDDDDDD',
    'DED1111DED',
    'DED1111DDD',
    'DEDDDDDDED',
    'DEEEEEEEED',
    'DEFFFFFFED',
    'DEFF222FED',
    'DEFF222FED',
    'DEFF222FED',
    'DDDDDDDDDD'
];

//  Dimensions
var previewSize = 6;
var spriteWidth = 8;
var spriteHeight = 8;

//  UI
var paletteArrow;
var coords;
var widthText;
var widthUp;
var widthDown;
var heightText;
var heightUp;
var heightDown;
var previewSizeUp;
var previewSizeDown;
var previewSizeText;
var nextFrameButton;
var prevFrameButton;
var frameText;
var saveIcon;
var saveText;
var rightCol = 532;

//  Drawing Area
var canvas;
var canvasBG;
var canvasGrid;
var canvasSprite;
var canvasZoom = 32;

//  Sprite Preview
var preview;
var previewBG;

//  Keys + Mouse
var keys;
var isDown = false;
var isErase = false;

//  Palette
var ci = 0;
var color = 0;
var palette = 0;
var pmap = [0,1,2,3,4,5,6,7,8,9,'A','B','C','D','E','F'];

//  Data
var frame = 1;
var frames = [[]];

var data;