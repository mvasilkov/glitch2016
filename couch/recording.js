/// <reference path="couch.d.ts" />
// 录制状态
var isRecording = false;
var mediaRecorder = null;
var recordedChunks = [];
var recordingStartTime = 0;
var recordingTimerInterval = null;
// 区域选择状态
var isSelectingArea = false;
var selectionStartX = 0;
var selectionStartY = 0;
var selectionEndX = 0;
var selectionEndY = 0;
// DOM元素
var screenshotBtn;
var recordBtn;
var recordingIndicator;
var recordingTimer;
var selectionOverlay;
var selectionBox;
// 初始化录制功能
function initRecording() {
    // 创建录制相关的DOM元素
    recordingIndicator = document.createElement('div');
    recordingIndicator.id = 'recording-indicator';
    recordingIndicator.style.display = 'none';
    container.appendChild(recordingIndicator);
    recordingTimer = document.createElement('div');
    recordingTimer.id = 'recording-timer';
    recordingTimer.style.display = 'none';
    container.appendChild(recordingTimer);
    selectionOverlay = document.createElement('div');
    selectionOverlay.id = 'selection-overlay';
    container.appendChild(selectionOverlay);
    selectionBox = document.createElement('div');
    selectionBox.id = 'selection-box';
    container.appendChild(selectionBox);
    // 获取按钮元素
    screenshotBtn = document.getElementById('screenshot-btn');
    recordBtn = document.getElementById('record-btn');
    // 添加按钮事件监听器
    screenshotBtn.addEventListener('click', handleScreenshotClick);
    recordBtn.addEventListener('click', handleRecordClick);
    // 添加键盘事件监听器
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);
    // 添加鼠标事件监听器用于区域选择
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    // 添加触摸事件监听器用于移动端区域选择
    document.addEventListener('touchstart', handleTouchStart);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);
}
// 处理截图按钮点击
function handleScreenshotClick(event) {
    if (event.shiftKey) {
        // 进入区域选择模式
        startAreaSelection();
    }
    else {
        // 完整截图
        takeFullScreenshot();
    }
}
// 处理录像按钮点击
function handleRecordClick() {
    if (isRecording) {
        // 停止录像
        stopRecording();
    }
    else {
        // 开始录像
        startRecording();
    }
}
// 处理键盘按下事件
function handleKeyDown(event) {
    switch (event.key) {
        case 'F12':
            event.preventDefault();
            if (event.shiftKey) {
                startAreaSelection();
            }
            else {
                takeFullScreenshot();
            }
            break;
        case 'F11':
            event.preventDefault();
            if (isRecording) {
                stopRecording();
            }
            else {
                startRecording();
            }
            break;
        case 'Escape':
            if (isSelectingArea) {
                cancelAreaSelection();
            }
            else if (isRecording) {
                cancelRecording();
            }
            break;
    }
}
// 处理键盘释放事件
function handleKeyUp(event) {
    // 不需要特殊处理
}
// 处理鼠标按下事件
function handleMouseDown(event) {
    if (isSelectingArea) {
        event.preventDefault();
        startSelection(event.clientX, event.clientY);
    }
}
// 处理鼠标移动事件
function handleMouseMove(event) {
    if (isSelectingArea) {
        event.preventDefault();
        updateSelection(event.clientX, event.clientY);
    }
}
// 处理鼠标释放事件
function handleMouseUp(event) {
    if (isSelectingArea) {
        event.preventDefault();
        endSelection(event.clientX, event.clientY);
    }
}
// 处理触摸开始事件
function handleTouchStart(event) {
    if (isSelectingArea && event.touches.length === 1) {
        event.preventDefault();
        var touch = event.touches[0];
        startSelection(touch.clientX, touch.clientY);
    }
}
// 处理触摸移动事件
function handleTouchMove(event) {
    if (isSelectingArea && event.touches.length === 1) {
        event.preventDefault();
        var touch = event.touches[0];
        updateSelection(touch.clientX, touch.clientY);
    }
}
// 处理触摸结束事件
function handleTouchEnd(event) {
    if (isSelectingArea) {
        event.preventDefault();
        // 使用最后一次触摸的位置
        var touch = event.changedTouches[0];
        endSelection(touch.clientX, touch.clientY);
    }
}
// 开始区域选择
function startAreaSelection() {
    isSelectingArea = true;
    selectionOverlay.style.display = 'block';
    selectionBox.style.display = 'block';
}
// 取消区域选择
function cancelAreaSelection() {
    isSelectingArea = false;
    selectionOverlay.style.display = 'none';
    selectionBox.style.display = 'none';
    selectionBox.style.left = '0px';
    selectionBox.style.top = '0px';
    selectionBox.style.width = '0px';
    selectionBox.style.height = '0px';
}
// 开始选择
function startSelection(clientX, clientY) {
    // 转换为画布坐标
    var rect = container.getBoundingClientRect();
    selectionStartX = (clientX - rect.left) * cscale;
    selectionStartY = (clientY - rect.top) * cscale;
    selectionEndX = selectionStartX;
    selectionEndY = selectionStartY;
}
// 更新选择区域
function updateSelection(clientX, clientY) {
    // 转换为画布坐标
    var rect = container.getBoundingClientRect();
    selectionEndX = (clientX - rect.left) * cscale;
    selectionEndY = (clientY - rect.top) * cscale;
    // 计算选择区域的位置和大小
    var x = Math.min(selectionStartX, selectionEndX);
    var y = Math.min(selectionStartY, selectionEndY);
    var width = Math.abs(selectionEndX - selectionStartX);
    var height = Math.abs(selectionEndY - selectionStartY);
    // 更新选择框的样式
    selectionBox.style.left = (x / cscale) + 'px';
    selectionBox.style.top = (y / cscale) + 'px';
    selectionBox.style.width = (width / cscale) + 'px';
    selectionBox.style.height = (height / cscale) + 'px';
}
// 结束选择并保存截图
function endSelection(clientX, clientY) {
    // 更新选择区域
    updateSelection(clientX, clientY);
    // 计算选择区域的位置和大小
    var x = Math.min(selectionStartX, selectionEndX);
    var y = Math.min(selectionStartY, selectionEndY);
    var width = Math.abs(selectionEndX - selectionStartX);
    var height = Math.abs(selectionEndY - selectionStartY);
    // 确保选择区域有一定大小
    if (width > 10 && height > 10) {
        // 保存区域截图
        takeAreaScreenshot(x, y, width, height);
    }
    // 取消区域选择
    cancelAreaSelection();
}
// 拍摄完整截图
function takeFullScreenshot() {
    // 创建一个离屏Canvas来绘制完整画面
    var offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = cwidth;
    offscreenCanvas.height = cheight;
    var offscreenContext = offscreenCanvas.getContext('2d');
    // 绘制背景
    offscreenContext.drawImage(backcanvas, 0, 0);
    // 绘制游戏内容
    offscreenContext.drawImage(canvas, 0, 0);
    // 保存为PNG
    saveCanvasAsPNG(offscreenCanvas, "couch2048_".concat(getCurrentTimestamp(), ".png"));
}
// 拍摄区域截图
function takeAreaScreenshot(x, y, width, height) {
    // 创建一个离屏Canvas来绘制选择区域
    var offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = width;
    offscreenCanvas.height = height;
    var offscreenContext = offscreenCanvas.getContext('2d');
    // 绘制背景的选择区域
    offscreenContext.drawImage(backcanvas, x, y, width, height, 0, 0, width, height);
    // 绘制游戏内容的选择区域
    offscreenContext.drawImage(canvas, x, y, width, height, 0, 0, width, height);
    // 保存为PNG
    saveCanvasAsPNG(offscreenCanvas, "couch2048_area_".concat(getCurrentTimestamp(), ".png"));
}
// 保存Canvas为PNG文件
function saveCanvasAsPNG(canvas, filename) {
    // 使用toBlob方法获取PNG blob
    canvas.toBlob(function (blob) {
        if (blob) {
            // 创建下载链接
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
            // 释放URL对象
            URL.revokeObjectURL(url);
        }
    }, 'image/png');
}
// 开始录像
function startRecording() {
    // 检查浏览器是否支持MediaRecorder API
    if (!('MediaRecorder' in window)) {
        alert('您的浏览器不支持录像功能，请使用Chrome、Firefox或Edge浏览器。');
        return;
    }
    // 创建一个离屏Canvas来录制游戏画面
    var offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = cwidth;
    offscreenCanvas.height = cheight;
    var offscreenContext = offscreenCanvas.getContext('2d');
    // 创建视频流
    var stream = offscreenCanvas.captureStream(60); // 60fps
    // 创建MediaRecorder
    mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp9' });
    // 重置录制数据
    recordedChunks = [];
    recordingStartTime = Date.now();
    // 监听数据可用事件
    mediaRecorder.ondataavailable = function (event) {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };
    // 监听录制结束事件
    mediaRecorder.onstop = function () {
        // 保存录制的视频
        saveRecording();
    };
    // 开始录制
    mediaRecorder.start();
    isRecording = true;
    // 更新UI
    recordBtn.textContent = '停止录像';
    recordBtn.classList.add('recording');
    recordingIndicator.style.display = 'block';
    recordingTimer.style.display = 'block';
    // 开始更新录制计时器
    recordingTimerInterval = window.setInterval(updateRecordingTimer, 1000);
    // 开始录制画面
    startRecordingLoop(offscreenContext);
}
// 停止录像
function stopRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
        // 更新UI
        recordBtn.textContent = '录像';
        recordBtn.classList.remove('recording');
        recordingIndicator.style.display = 'none';
        recordingTimer.style.display = 'none';
        // 停止计时器
        if (recordingTimerInterval) {
            clearInterval(recordingTimerInterval);
            recordingTimerInterval = null;
        }
    }
}
// 取消录像
function cancelRecording() {
    if (mediaRecorder && isRecording) {
        mediaRecorder.stop();
        isRecording = false;
        // 更新UI
        recordBtn.textContent = '录像';
        recordBtn.classList.remove('recording');
        recordingIndicator.style.display = 'none';
        recordingTimer.style.display = 'none';
        // 停止计时器
        if (recordingTimerInterval) {
            clearInterval(recordingTimerInterval);
            recordingTimerInterval = null;
        }
        // 清除录制数据
        recordedChunks = [];
    }
}
// 开始录制循环
function startRecordingLoop(offscreenContext) {
    if (!isRecording)
        return;
    // 绘制当前游戏画面到离屏Canvas
    offscreenContext.clearRect(0, 0, cwidth, cheight);
    offscreenContext.drawImage(backcanvas, 0, 0);
    offscreenContext.drawImage(canvas, 0, 0);
    // 继续下一个帧
    requestAnimationFrame(function () { return startRecordingLoop(offscreenContext); });
}
// 更新录制计时器
function updateRecordingTimer() {
    var elapsedTime = Date.now() - recordingStartTime;
    var seconds = Math.floor(elapsedTime / 1000);
    var hours = Math.floor(seconds / 3600);
    var minutes = Math.floor((seconds % 3600) / 60);
    var secs = seconds % 60;
    // 格式化时间为HH:MM:SS
    var formattedTime = "".concat(padZero(hours), ":").concat(padZero(minutes), ":").concat(padZero(secs));
    recordingTimer.textContent = formattedTime;
}
// 保存录制的视频
function saveRecording() {
    if (recordedChunks.length === 0)
        return;
    // 创建视频Blob
    var videoBlob = new Blob(recordedChunks, { type: 'video/webm' });
    // 创建下载链接
    var url = URL.createObjectURL(videoBlob);
    var a = document.createElement('a');
    a.href = url;
    a.download = "couch2048_video_".concat(getCurrentTimestamp(), ".webm");
    a.click();
    // 释放URL对象
    URL.revokeObjectURL(url);
}
// 补零函数
function padZero(num) {
    return num < 10 ? "0".concat(num) : "".concat(num);
}
// 获取当前时间戳（YYYYMMDD_HHMMSS格式）
function getCurrentTimestamp() {
    var now = new Date();
    var year = now.getFullYear();
    var month = padZero(now.getMonth() + 1);
    var day = padZero(now.getDate());
    var hours = padZero(now.getHours());
    var minutes = padZero(now.getMinutes());
    var seconds = padZero(now.getSeconds());
    return "".concat(year).concat(month).concat(day, "_").concat(hours).concat(minutes).concat(seconds);
}
// 导出初始化函数
window.initRecording = initRecording;
