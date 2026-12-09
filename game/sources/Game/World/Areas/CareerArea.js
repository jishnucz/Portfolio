import * as THREE from 'three/webgpu'
import { Game } from '../../Game.js'
import { color, float, Fn, luminance, max, mix, positionGeometry, step, texture, uniform, uv, vec4 } from 'three/tsl'
import gsap from 'gsap'
import { clamp } from 'three/src/math/MathUtils.js'
import { Area } from './Area.js'
import { TextCanvas } from '../../TextCanvas.js'
import { careerLines, careerStart, careerEnd } from '../../../data/career.js'

export class CareerArea extends Area
{
    constructor(references)
    {
        super(references)

        // Debug
        if(this.game.debug.active)
        {
            this.debugPanel = this.game.debug.panel.addFolder({
                title: '💼 Career',
                expanded: false,
            })
        }

        this.setSounds()
        this.setLines()
        this.setGrooves()
        this.setLegends()
        this.setYears()
        this.setAchievement()
    }

    setSounds()
    {
        this.sounds = {}
        this.sounds.stoneOut = this.game.audio.register({
            path: 'sounds/stoneSlides/stoneSlideOut.mp3',
            autoplay: false,
            loop: false,
            volume: 0.3,
            antiSpam: 0.1,
            positions: new THREE.Vector3(),
            distanceFade: 14,
            onPlay: (item, line) =>
            {
                item.positions[0].copy(line.origin)
                item.rate = 1.2 + line.index * 0.1
            }
        })
        this.sounds.stoneIn = this.game.audio.register({
            path: 'sounds/stoneSlides/stoneSlideIn.mp3',
            autoplay: false,
            loop: false,
            volume: 0.2,
            rate: 0.8,
            antiSpam: 0.1,
            positions: new THREE.Vector3(),
            distanceFade: 14,
            onPlay: (item, line) =>
            {
                item.positions[0].copy(line.origin)
                // item.rate = 0.9 + Math.random() * 0.2
            }
        })
    }

    setLines()
    {
        this.lines = {}
        this.lines.items = []
        this.lines.activeElevation = 2.5
        this.lines.padding = 0.25
        
        const lineGroups = this.references.items.get('line')

        const colors = {
            blue: uniform(color('#5390ff')),
            orange: uniform(color('#ff8039')),
            purple: uniform(color('#b65fff')),
            green: uniform(color('#a2ffab'))
        }
        this.lines.colors = colors

        // Portfolio port: re-lay the six stones from data/career.js along the whole year track (unit = world units per year).
        // References are in world space: lanes are Blender-local x (1.22 / 3.21 / -0.793) offset by the year sign (local x -2.805).
        // Bruno's grooves for his own dates were removed from areas.glb; each line now gets a groove drawn to its real length.
        const year = this.references.items.get('year')[0].position
        const trackZ = year.z
        const lanesX = [ 1.22, 3.21, - 0.793 ].map(x => year.x + 2.805 + x)
        this.unit = 17 / (careerEnd + 1 - careerStart) // the white year track is ~17.3 units long
        const unused = lineGroups.slice(careerLines.length)
        unused.forEach(group => group.removeFromParent()) // not .visible = false: area frustum culling turns visibility back on
        lineGroups.slice(0, careerLines.length).forEach((group, k) =>
        {
            const data = careerLines[k]
            const stone = group.children.find(child => child.name.startsWith('stone'))
            // Same label placement and size on every stone (Bruno sized each label to his own text)
            const text = stone.children.find(child => child.name.startsWith('careerText'))
            text.position.set(0.87, 0.68, - 0.92)
            text.scale.set(1.6, 1, 0.3)
            group.position.x = lanesX[data.lane]
            group.position.z = trackZ - (data.start - careerStart) * this.unit
            Object.assign(group.userData, { size: data.size * this.unit, hasEnd: data.hasEnd, color: data.color, texture: data.texture })
        })

        for(const group of lineGroups.slice(0, careerLines.length))
        {
            const line = {}
            line.group = group
            line.size = parseFloat(line.group.userData.size)
            line.hasEnd = line.group.userData.hasEnd
            line.color = line.group.userData.color
            line.texture = this.game.resources[`${line.group.userData.texture}Texture`]

            line.stone = line.group.children.find(child => child.name.startsWith('stone'))
            line.stone.position.y = 0
            
            line.origin = line.group.position.clone()
            
            line.isIn = false
            line.isUp = false
            line.elevationTarget = 0
            line.offsetTarget = 0
            line.labelReveal = uniform(0)

            {
                line.textMesh = line.stone.children.find(child => child.name.startsWith('careerText'))

                const material = new THREE.MeshLambertNodeMaterial({ transparent: true })
                
                const baseColor = colors[line.color]

                material.outputNode = Fn(() =>
                {
                    const baseUv = uv().toVar()

                    step(baseUv.x, line.labelReveal).lessThan(0.5).discard()

                    const textureColor = texture(line.texture, baseUv)

                    const alpha = step(0.1, max(textureColor.r, textureColor.g))

                    const emissiveColor = baseColor.div(luminance(baseColor)).mul(1.7)

                    const maskColor = color('#fff4e6') // Portfolio port: cream subtitle (was #251f2b, unreadable at night)
                    const finalColor = mix(maskColor, emissiveColor, textureColor.r)
                    
                    return vec4(finalColor, alpha)
                })()

                // Mesh
                line.textMesh.castShadow = false
                line.textMesh.receiveShadow = false
                line.textMesh.material = material
            }

            this.lines.items.push(line)
        }

        this.lines.items.sort((a, b) => b.origin.z - a.origin.z)

        let i = 0
        for(const line of this.lines.items)
        {
            line.index = i++
        }

        // Debug
        if(this.game.debug.active)
        {
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.blue.value, 'blue')
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.orange.value, 'orange')
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.purple.value, 'purple')
            this.game.debug.addThreeColorBinding(this.debugPanel, colors.green.value, 'green')
        }
    }

    // Portfolio port: one groove per line, drawn to its real length (dark slot, glowing centre line, square caps)
    setGrooves()
    {
        const dark = new THREE.MeshLambertNodeMaterial({ color: '#2a2233' })
        const glow = {}
        for(const [name, value] of Object.entries(this.lines.colors))
        {
            glow[name] = new THREE.MeshBasicNodeMaterial()
            glow[name].colorNode = value.div(luminance(value)).mul(1.2)
        }

        const flat = (width, length) => new THREE.PlaneGeometry(width, length).rotateX(- Math.PI / 2).translate(0, 0, - length / 2)
        const cap = new THREE.PlaneGeometry(0.22, 0.22).rotateX(- Math.PI / 2)
        const capBase = new THREE.PlaneGeometry(0.4, 0.4).rotateX(- Math.PI / 2)

        for(const line of this.lines.items)
        {
            const group = new THREE.Group()
            group.position.set(line.origin.x, 0.05, line.origin.z)

            group.add(new THREE.Mesh(flat(0.3, line.size), dark))
            const centre = new THREE.Mesh(flat(0.05, line.size), glow[line.color])
            centre.position.y = 0.004
            group.add(centre)

            for(const z of line.hasEnd ? [ 0, - line.size ] : [ 0 ])
            {
                const base = new THREE.Mesh(capBase, dark)
                base.position.set(0, 0.002, z)
                const light = new THREE.Mesh(cap, glow[line.color])
                light.position.set(0, 0.006, z)
                group.add(base, light)
            }

            this.game.scene.add(group)
            this.objects.hideable.push(group)
        }
    }

    // Portfolio port: what each lane is, painted on the ground before the first year
    setLegends()
    {
        const year = this.references.items.get('year')[0].position
        const lanes = [ [ 'EDUCATION', 1.22, 'blue' ], [ 'WORK', 3.21, 'orange' ], [ 'RESEARCH', - 0.793, 'purple' ] ]

        for(const [ label, x, colorName ] of lanes)
        {
            const textCanvas = new TextCanvas('Amatic SC', 700, 0.45, 1.9, 0.6, 200, 'center', 0.5)
            document.fonts.ready.then(() => textCanvas.updateText(label))

            const material = new THREE.MeshBasicNodeMaterial({ transparent: true })
            const tint = this.lines.colors[colorName]
            material.colorNode = mix(color('#fff4e6'), tint.div(luminance(tint)).mul(0.9), 0.35)
            // canvas texture is stored flipped for the billboards, so read it upside down on a ground plane
            material.opacityNode = texture(textCanvas.texture, uv().flipY()).r

            const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.6), material)
            mesh.rotation.x = - Math.PI / 2
            mesh.position.set(year.x + 2.805 + x, 0.06, year.z + 0.9)
            this.game.scene.add(mesh)
            this.objects.hideable.push(mesh)
        }
    }

    setYears()
    {
        this.year = {}
        this.year.group = this.references.items.get('year')[0]
        this.year.originZ = this.year.group.position.z
        this.year.size = (careerEnd + 1 - careerStart) * this.unit
        this.year.offsetTarget = 0
        this.year.start = careerStart
        this.year.current = this.year.start

        //    Digit indexes
        //
        //      --- 0 ---
        //    |           |
        //    5           1
        //    |           |
        //      --- 6 --- 
        //    |           |
        //    4           2
        //    |           |
        //      --- 3 ---

        const a = 255

        const digitData = new Uint8Array([
            a, a, a, a, a, a, 0, // 0
            0, a, a, 0, 0, 0, 0, // 1
            a, a, 0, a, a, 0, a, // 2
            a, a, a, a, 0, 0, a, // 3
            0, a, a, 0, 0, a, a, // 4
            a, 0, a, a, 0, a, a, // 5
            a, 0, a, a, a, a, a, // 6
            a, a, a, 0, 0, 0, 0, // 7
            a, a, a, a, a, a, a, // 8
            a, a, a, a, 0, a, a, // 9
        ])

        this.year.digitsTexture = new THREE.DataTexture(
            digitData,
            7,
            10,
            THREE.RedFormat,
            THREE.UnsignedByteType,
            THREE.UVMapping,
            THREE.ClampToEdgeWrapping,
            THREE.ClampToEdgeWrapping,
            THREE.NearestFilter,
            THREE.NearestFilter
        )
        this.year.digitsTexture.generateMipmaps = false
        this.year.digitsTexture.needsUpdate = true

        this.year.digits = []

        const digitMeshes = this.year.group.children.filter(child => child.name.startsWith('digit'))

        for(const mesh of digitMeshes)
        {
            const digit = {}
            digit.mesh = mesh
            digit.indexUniform = uniform(0)
            
            const material = new THREE.MeshBasicNodeMaterial()
            material.outputNode = vec4(1.7)

            material.positionNode = Fn(() =>
            {
                const barUv = uv(1).toVar()

                const uvY = digit.indexUniform.div(10).add(float(0.5).div(10))
                barUv.y.assign(uvY)

                const barActive = texture(this.year.digitsTexture, barUv).r

                const newPosition = positionGeometry.toVar()
                newPosition.y.subAssign(barActive.oneMinus())

                return newPosition
            })()

            digit.mesh.material = material

            this.year.digits.push(digit)
        }

        this.year.updateDigits = (year = 2025) =>
        {
            const yearString = `${year}`
            let i = 0
            for(const digit of this.year.digits)
            {
                digit.indexUniform.value = parseInt(yearString[i])
                i++
            }
        }

        this.year.updateDigits(this.year.current)

        // // Test mesh
        // const mesh = new THREE.Mesh(
        //     new THREE.PlaneGeometry(2, 2),
        //     new THREE.MeshBasicMaterial({ map: this.year.digitsTexture, side: THREE.DoubleSide })
        // )
        // mesh.position.y = 4
        // mesh.position.z = -30
        // mesh.position.x = -10
        // this.game.scene.add(mesh)
    }

    setAchievement()
    {
        this.events.on('boundingIn', () =>
        {
            this.game.achievements.setProgress('areas', 'career')
        })
    }

    update()
    {
        // Lines
        for(const line of this.lines.items)
        {
            const delta = line.origin.z - this.game.player.position.z

            // Is in
            if(delta > - this.lines.padding && delta < line.size + this.lines.padding * 2)
            {
                if(!line.isIn)
                {
                    line.isIn = true
                    gsap.to(line.labelReveal, { value: 1, duration: 1, delay: 0.3, overwrite: true, ease: 'power2.inOut' })
                }
            }

            // Is out
            else
            {
                if(line.isIn)
                {
                    line.isIn = false
                    gsap.to(line.labelReveal, { value: 0, duration: 1, overwrite: true, ease: 'power2.inOut' })
                }
            }

            // Elevation
            if(line.isIn)
            {
                if(!line.isUp)
                {
                    line.isUp = true
                    this.sounds.stoneOut.play(line)
                }
            }
            else
            {
                if(delta > line.size)
                {
                    if(line.hasEnd)
                    {
                        if(line.isUp)
                        {
                            line.isUp = false
                            gsap.delayedCall(0.3, () =>
                            {
                                this.sounds.stoneIn.play(line)
                            })
                        }
                    }
                }
                else
                {
                    if(line.isUp)
                    {
                        line.isUp = false
                        gsap.delayedCall(0.3, () =>
                        {
                            this.sounds.stoneIn.play(line)
                        })
                    }
                }
            }

            line.elevationTarget = line.isUp ? this.lines.activeElevation : 0
            line.stone.position.y += (line.elevationTarget - line.stone.position.y) * this.game.ticker.deltaScaled * 3

            // Position
            if(line.isIn)
            {
                if(line.stone.position.y > 1)
                    line.offsetTarget = - clamp(delta, 0, line.size)
            }
            else
            {
                // End
                if(delta > line.size)
                    line.offsetTarget = - line.size
                // Start
                else
                    line.offsetTarget = 0
            }

            line.stone.position.z += (line.offsetTarget - line.stone.position.z) * this.game.ticker.deltaScaled * 10
        }

        // Year
        const delta = this.year.originZ - this.game.player.position.z

        if(delta > this.year.size)
            this.year.offsetTarget = this.year.size
        else if(delta < 0)
            this.year.offsetTarget = 0
        else
            this.year.offsetTarget = delta

        const finalPositionZ = this.year.originZ - this.year.offsetTarget
        this.year.group.position.z += (finalPositionZ - this.year.group.position.z) * this.game.ticker.deltaScaled * 10

        const yearCurrent = this.year.start + Math.min(Math.floor(this.year.offsetTarget / this.unit), careerEnd - careerStart)

        if(yearCurrent !== this.year.current)
        {
            this.year.current = yearCurrent
            this.year.updateDigits(this.year.current)
        }
    }
}