/// <reference path="couch.d.ts" />

const loadingScreen = <HTMLElement>document.getElementById('load')
const startScreen = <HTMLElement>document.getElementById('home')
const startButton = <HTMLElement>document.getElementById('start')
const customSceneButton = <HTMLElement>document.getElementById('custom-scene')
const endScreen = <HTMLElement>document.getElementById('end')
const resetButton = <HTMLElement>document.getElementById('reset')
const editorScreen = document.createElement('div')
editorScreen.id = 'editor'
editorScreen.style.display = 'none'
container.appendChild(editorScreen)

startScreen.addEventListener('mousedown', cancel)
startScreen.addEventListener('touchstart', cancel)

startButton.addEventListener('mousedown', start)
startButton.addEventListener('touchstart', start)
customSceneButton.addEventListener('mousedown', openSceneEditor)
customSceneButton.addEventListener('touchstart', openSceneEditor)

endScreen.addEventListener('mousedown', cancel)
endScreen.addEventListener('touchstart', cancel)

resetButton.addEventListener('mousedown', reset)
resetButton.addEventListener('touchstart', reset)

function cancel(event: Event) {
    const target = <HTMLElement>event.target
    if (target.tagName != 'INPUT' && target.tagName != 'LABEL') {
        event.preventDefault()
        event.stopPropagation()
    }
}

function start() {
    container.removeChild(startScreen)

    aa.play('new')

    if ((isMobile || cscale > 1) && document.body.requestFullscreen) {
        document.body.requestFullscreen()
    }
}

function openSceneEditor() {
    container.removeChild(startScreen)
    editorScreen.style.display = 'block'
    
    // Create editor UI
    editorScreen.innerHTML = `
        <div style="position: absolute; top: 20px; left: 20px; z-index: 100;">
            <h1>Scene Editor</h1>
            <div id="furniture-library" style="background: rgba(0, 0, 0, 0.7); padding: 10px; border-radius: 5px; margin-bottom: 10px;">
                <h3>Furniture Library</h3>
                <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                    <button class="furniture-btn" data-type="table">Table</button>
                    <button class="furniture-btn" data-type="chair">Chair</button>
                    <button class="furniture-btn" data-type="tvStand">TV Stand</button>
                    <button class="furniture-btn" data-type="bookshelf">Bookshelf</button>
                    <button class="furniture-btn" data-type="coffeeTable">Coffee Table</button>
                    <button class="furniture-btn" data-type="vase">Vase</button>
                </div>
            </div>
            <div style="display: flex; gap: 10px;">
                <button id="save-scene-btn">Save Scene</button>
                <button id="load-scene-btn">Load Scene</button>
                <button id="back-to-menu-btn">Back to Menu</button>
            </div>
        </div>
        <div id="scene-canvas-container" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"></div>
    `
    
    // Add CSS for buttons
    const style = document.createElement('style')
    style.textContent = `
        .furniture-btn {
            background: #c6ff00;
            color: #000;
            border: none;
            padding: 5px 10px;
            border-radius: 3px;
            cursor: pointer;
            font-weight: bold;
        }
        
        .furniture-btn:hover {
            background: #fff;
        }
        
        #save-scene-btn, #load-scene-btn, #back-to-menu-btn {
            background: #c6ff00;
            color: #000;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-weight: bold;
            font-size: 16px;
        }
        
        #save-scene-btn:hover, #load-scene-btn:hover, #back-to-menu-btn:hover {
            background: #fff;
        }
    `
    document.head.appendChild(style)
    
    // Add event listeners for furniture buttons
    const furnitureButtons = editorScreen.querySelectorAll('.furniture-btn')
    furnitureButtons.forEach(button => {
        button.addEventListener('mousedown', (e) => {
            const type = (e.target as HTMLElement).dataset.type
            if (type) {
                // Add furniture at center of screen
                addFurniture(type, cwidth / 2, cheight / 2)
            }
        })
    })
    
    // Add event listeners for editor buttons
    document.getElementById('save-scene-btn')?.addEventListener('mousedown', saveScene)
    document.getElementById('load-scene-btn')?.addEventListener('mousedown', loadScene)
    document.getElementById('back-to-menu-btn')?.addEventListener('mousedown', closeSceneEditor)
    
    // Clear any existing bodies and add couch
    bodies = []
    vertices = []
    constraints = []
    furnitures = []
    
    draggingPoint = null
    pointer.dragging = false
    selectedFurniture = null
    
    // Add couch to editor
    couch = new Cushion(280, 480, 400, 60)
    armrest0 = new Cushion(220, 420, 60, 120)
    armrest1 = new Cushion(680, 420, 60, 120)
    
    new Constraint(couch, couch.handle0, armrest0.handle0, 0.1)
    new Constraint(couch, couch.handle1, armrest1.handle1, 0.1)
}

function gameover() {
    endScreen.style.display = 'block'

    aa.play('win')
}

function reset() {
    endScreen.style.display = 'none'

    aa.play('new')

    bodies = []
    vertices = []
    constraints = []

    draggingPoint = null
    pointer.dragging = false

    init()
}

function closeSceneEditor() {
    container.removeChild(editorScreen)
    container.appendChild(startScreen)
    
    // Reset to initial state
    bodies = []
    vertices = []
    constraints = []
    furnitures = []
    
    draggingPoint = null
    pointer.dragging = false
    selectedFurniture = null
    
    init()
}

// Scene save and load functions
function saveScene() {
    const sceneData = {
        furnitures: furnitures.map(f => ({
            type: f.type,
            x: f.center.x,
            y: f.center.y,
            rotation: f.rotation,
            scale: f.scale
        }))
    }
    
    const dataStr = JSON.stringify(sceneData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    
    const link = document.createElement('a')
    const now = new Date()
    const year = now.getFullYear()
    const month = (now.getMonth() + 1).toString().length === 1 ? '0' + (now.getMonth() + 1) : (now.getMonth() + 1).toString()
    const day = now.getDate().toString().length === 1 ? '0' + now.getDate() : now.getDate().toString()
    const hours = now.getHours().toString().length === 1 ? '0' + now.getHours() : now.getHours().toString()
    const minutes = now.getMinutes().toString().length === 1 ? '0' + now.getMinutes() : now.getMinutes().toString()
    const seconds = now.getSeconds().toString().length === 1 ? '0' + now.getSeconds() : now.getSeconds().toString()
    const fileName = `scene_${year}${month}${day}_${hours}${minutes}${seconds}.json`
    link.href = url
    link.download = fileName
    link.click()
    
    URL.revokeObjectURL(url)
}

function loadScene() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json'
    input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (!file) return
        
        const reader = new FileReader()
        reader.onload = (event) => {
            try {
                const sceneData = JSON.parse(event.target?.result as string)
                
                // Clear existing furnitures
                furnitures.forEach(f => removeFurniture(f))
                
                // Add loaded furnitures
                sceneData.furnitures.forEach((fData: any) => {
                    const furniture = new Furniture(fData.type, fData.x, fData.y)
                    furniture.rotation = fData.rotation
                    furniture.scale = fData.scale
                    furnitures.push(furniture)
                    bodies.push(furniture)
                })
            } catch (error) {
                alert('Failed to load scene file')
                console.error(error)
            }
        }
        reader.readAsText(file)
    }
    input.click()
}
