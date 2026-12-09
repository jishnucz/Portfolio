import { Events } from './Events.js'
import { Game } from './Game.js'

export class Quality
{
    constructor()
    {
        this.game = Game.getInstance()

        this.events = new Events()

        const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
        // Portfolio port: laptop integrated graphics (measured 12–25 fps on High) start on Low at a 0.75 render scale,
        // so the background shader compile targets the settings that will actually be used
        const gl = document.createElement('canvas').getContext('webgl2')
        const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info')
        const gpu = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : ''
        this.integrated = !isMobile && /Intel|Iris|UHD Graphics|Radeon(TM) Graphics|Radeon Graphics|Vega d+ Graphics/i.test(gpu)

        this.level = isMobile || this.integrated ? 1 : 0 // 0 = highest quality
        this.picked = false // Portfolio port: true once the player chooses a level in Options

        this.setAutoLow()

        // Debug
        if(this.game.debug.active)
        {
            const debugPanel = this.game.debug.panel.addFolder({
                title: '⚙️ Quality',
                expanded: false,
            })

            this.game.debug.addButtons(
                debugPanel,
                {
                    low: () =>
                    {
                        this.changeLevel(1)
                    },
                    high: () =>
                    {
                        this.changeLevel(0)
                    },
                },
                'change'
            )
        }
    }

    changeLevel(level = 0)
    {
        // Same
        if(level === this.level)
            return
            
        this.level = level
        this.events.trigger('change', [ this.level ])

        // Portfolio port: Low also caps the render resolution at 1× (4× fewer pixels on high-DPI screens)
        this.game.viewport.lowResolution = this.level === 1
        this.game.viewport.measure()
        this.game.viewport.events.trigger('change')
    }

    /**
     * Portfolio port: on weak GPUs (a laptop's integrated graphics measured 12–25 fps on High), step down when two
     * consecutive 2-second windows of play run under ~35 fps: first to Low, then to a 0.75 and finally a 0.6 render
     * scale (fill rate is what limits integrated GPUs). Stops as soon as the player picks a level in Options.
     */
    setAutoLow()
    {
        let last = 0
        let frames = []
        let slowWindows = 0

        const sample = (now) =>
        {
            if(this.picked || this.game.viewport?.renderScale === 0.6)
                return

            const playing = this.game.reveal?.step === 2 && this.game.prewarmDone
            if(playing && last)
                frames.push(now - last)
            last = now

            if(frames.length && frames.reduce((a, b) => a + b, 0) > 2000)
            {
                frames.sort((a, b) => a - b)
                const median = frames[Math.floor(frames.length / 2)]
                slowWindows = median > 28 ? slowWindows + 1 : 0
                frames = []

                if(slowWindows >= 2)
                {
                    slowWindows = 0
                    if(this.level === 0)
                    {
                        this.changeLevel(1)
                    }
                    else
                    {
                        this.game.viewport.renderScale = this.game.viewport.renderScale === 0.75 ? 0.6 : 0.75
                        this.game.viewport.measure()
                        this.game.viewport.events.trigger('change')
                    }
                }
            }

            requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
    }
}