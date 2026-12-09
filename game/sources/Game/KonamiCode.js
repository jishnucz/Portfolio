import * as THREE from 'three/webgpu'
import { Game } from './Game.js'
import { VisualVehicle } from './World/VisualVehicle.js'
import { Events } from './Events.js'

// Cars in the Vehicle switch, in order. Physics wheels per car: the GTO's real proportions need smaller wheels
// (values printed by scripts/convert-gto.mjs). visualTop caps how high a wheel is drawn when the suspension compresses
// (braking, landing), so tyres stay inside tight wheel arches. Cars without an entry use the jeep's wheels.
export const vehicles = [ 'default', 'oldSchool', 'gto' ]
const wheelSettings = {
    // offset.y: the wheel rests (suspension 0.788) at the model's axle, y -0.551 (convert-gto.mjs WHEEL_CENTER_Y).
    // visualTop: the drawn tyre may rise 0.18 into the arch (0.22 painted clearance) before it's held; a lower cap
    // drew it below the physics wheel, so it sank into the road.
    gto: { radius: 0.199, offset: { x: 0.9, y: 0.237, z: 0.676 }, visualTop: -0.37 },
}

export class KonamiCode
{
    constructor(once = false)
    {
        this.game = Game.getInstance()

        let index = 0
        this.vehicle = 'default'
        this.loadCount = 0
        this.events = new Events()
        const sequence = [
            [ 'ArrowUp', 'KeyW' ],
            [ 'ArrowUp', 'KeyW' ],
            [ 'ArrowDown', 'KeyS' ],
            [ 'ArrowDown', 'KeyS' ],
            [ 'ArrowLeft', 'KeyA' ],
            [ 'ArrowRight', 'KeyD' ],
            [ 'ArrowLeft', 'KeyA' ],
            [ 'ArrowRight', 'KeyD' ],
            [ 'KeyB' ],
            [ 'KeyQ', 'KeyA' ],
        ]

        const callback = (event) =>
        {
            const sequenceItem = sequence[index]

            if(sequenceItem.indexOf(event.code) !== -1)
            {
                index++

                if(index === sequence.length)
                {
                    this.activate()

                    if(once)
                        document.removeEventListener('keydown', callback)

                    index = 0
                }
            }
            else
            {
                index = 0
            }
        }
        document.addEventListener('keydown', callback)
    }

    async activate()
    {
        await this.useVehicle(this.vehicle === 'oldSchool' ? 'default' : 'oldSchool')

        // Achievement
        this.game.achievements.setProgress('konami', 1)
    }

    /**
     * Portfolio port: swap the visual car (also offered in Options → Vehicle). The chassis physics is shared; only the
     * wheels change, keeping the same ride height. A fresh copy is loaded each time because VisualVehicle takes ownership of the scene.
     */
    async useVehicle(name = 'default')
    {
        if(this.swapping || name === this.vehicle)
            return

        this.swapping = true
        const resources = await this.game.resourcesLoader.load([
            [ 'vehicle', `vehicle/${name}${this.game.compressedModelSuffix ?? ''}.glb?cb=${++this.loadCount}`, 'gltf' ],
        ])
        this.swapping = false

        this.setWheels(name)
        this.game.world.visualVehicle.destroy()
        this.game.world.visualVehicle = new VisualVehicle(resources.vehicle.scene)
        this.vehicle = name
        this.events.trigger('vehicle', [ name ])

        if(this.game.world.confetti)
        {
            this.game.world.confetti.pop(this.game.player.position.clone())
            this.game.world.confetti.pop(this.game.player.position.clone().add(new THREE.Vector3(1, -1, 1.5)))
            this.game.world.confetti.pop(this.game.player.position.clone().add(new THREE.Vector3(1, -1, -1.5)))
        }
    }

    setWheels(name)
    {
        const wheels = this.game.physicalVehicle.wheels
        this.defaultWheels ??= { radius: wheels.settings.radius, offset: { ...wheels.settings.offset }, visualTop: -0.5 }
        const target = wheelSettings[name] ?? this.defaultWheels

        wheels.settings.radius = target.radius
        wheels.settings.offset.x = target.offset.x
        wheels.settings.offset.z = target.offset.z
        wheels.settings.visualTop = target.visualTop ?? this.defaultWheels.visualTop
        // without an explicit mount height, smaller wheels hang lower so the chassis keeps its height above the ground
        wheels.settings.offset.y = target.offset.y ?? this.defaultWheels.offset.y + target.radius - this.defaultWheels.radius
        wheels.updateSettings()
    }
}