import './threejs-override.js'
import { Game } from './Game/Game.js'
import consoleLog from './data/consoleLog.js'

if(import.meta.env.VITE_LOG)
    console.log(
        ...consoleLog
    )

// Portfolio port: without WebGL 2 or WebGPU the game can't render, so show links instead of a blank page.
const canRender = !!document.createElement('canvas').getContext('webgl2') || !!(await navigator.gpu?.requestAdapter().catch(() => null))

if(!canRender)
{
    document.querySelector('.boot')?.remove()
    document.querySelector('.game').remove()
    document.querySelector('.no-webgl').hidden = false
}
else if(import.meta.env.VITE_GAME_PUBLIC)
    window.game = new Game()
else
    new Game()