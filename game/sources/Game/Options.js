import { Game } from './Game.js'
import { vehicles } from './KonamiCode.js'

export class Options
{
    constructor()
    {
        this.game = Game.getInstance()
        this.element = this.game.menu.items.get('options').contentElement

        this.setSound()
        this.setQuality()
        this.setVehicle()
        this.setRespawn()
        this.setReset()
        this.setRenderer()
        this.setServer()
    }

    // Portfolio port: cycle through the cars (Bruno's jeep and old-school car, the 1965 GTO)
    setVehicle()
    {
        const element = this.element.querySelector('.js-vehicle-toggle')
        const text = element.querySelector('span')
        const names = { default: 'Jeep', oldSchool: 'Old school', gto: '1965 GTO' }

        element.addEventListener('click', () =>
        {
            const konami = this.game.konamiCode
            konami.useVehicle(vehicles[(vehicles.indexOf(konami.vehicle) + 1) % vehicles.length])
        })

        this.updateVehicle = () => { text.textContent = names[this.game.konamiCode?.vehicle ?? 'default'] }
        this.updateVehicle()
    }

    setSound()
    {
        const element = this.element.querySelector('.js-audio-toggle')

        element.addEventListener('click', this.game.audio.mute.toggle)
    }

    setQuality()
    {
        const element = this.element.querySelector('.js-quality-toggle')
        const text = element.querySelector('span')
        text.textContent = this.game.quality.level === 0 ? 'High' : 'Smooth'

        element.addEventListener('click', () =>
        {
            this.game.quality.picked = true
            this.game.quality.changeLevel(this.game.quality.level === 0 ? 1 : 0)
        })

        this.game.quality.events.on('change', () =>
        {
            text.textContent = this.game.quality.level === 0 ? 'High' : 'Smooth'
        })
    }

    setRespawn()
    {
        const element = this.element.querySelector('.js-respawn')

        element.addEventListener('click', () =>
        {
            this.game.player.respawn()
            this.game.menu.close()
        })
    }

    setReset()
    {
        const element = this.element.querySelector('.js-reset')

        element.addEventListener('click', () =>
        {
            this.game.reset()
            this.game.menu.close()
        })
    }

    setRenderer()
    {        
        if(this.game.rendering.renderer.backend.isWebGLBackend)
        {
            const element = this.element.querySelector('.js-renderer')
            element.classList.remove('is-success')
            element.classList.add('is-danger')

            const text = element.querySelector('span')
            text.textContent = 'WebGL'

            const tooltip = element.querySelector('.js-tooltip')
            tooltip.innerHTML = /* html */`WebGL: your browser has no WebGPU, so the world may run slower. Try the latest Chrome or Edge.`
        }
    }

    setServer()
    {
        const element = this.element.querySelector('.js-server')
        if(!element) // Portfolio port: no multiplayer server, so the row is gone
            return
        const text = element.querySelector('span')
        const tooltip = element.querySelector('.js-tooltip')
        
        const update = (connected) =>
        {
            if(connected)
            {
                element.classList.add('is-success')
                element.classList.remove('is-danger')
                
                text.textContent = 'Online'

                tooltip.innerHTML = /* html */`Enjoy the <strong>multiplayer</strong> features`
            }
            else
            {
                element.classList.remove('is-success')
                element.classList.add('is-danger')
                text.textContent = 'Offline'

                tooltip.innerHTML = /* html */`Should be back soon`
            }
        }

        update(this.game.server.connected)

        this.game.server.events.on('connected', () =>
        {
            update(true)
        })
        this.game.server.events.on('disconnected', () =>
        {
            update(false)
        })
    }
}