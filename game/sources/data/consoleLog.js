import * as THREE from 'three/webgpu'

const text = `
     ██╗ ██╗ ███████╗ ██╗  ██╗ ███╗   ██╗ ██╗   ██╗     ███╗   ███╗
     ██║ ██║ ██╔════╝ ██║  ██║ ████╗  ██║ ██║   ██║     ████╗ ████║
     ██║ ██║ ███████╗ ███████║ ██╔██╗ ██║ ██║   ██║     ██╔████╔██║
██   ██║ ██║ ╚════██║ ██╔══██║ ██║╚██╗██║ ██║   ██║     ██║╚██╔╝██║
╚█████╔╝ ██║ ███████║ ██║  ██║ ██║ ╚████║ ╚██████╔╝     ██║ ╚═╝ ██║
 ╚════╝  ╚═╝ ╚══════╝ ╚═╝  ╚═╝ ╚═╝  ╚═══╝  ╚═════╝      ╚═╝     ╚═╝

╔═ Hello ═══════════════╗
║ Thanks for looking under the hood!
║ This 3D world is built on the open-source folio-2025 (MIT licence):
║ https://github.com/brunosimon/folio-2025 (licence text: /world/license.txt)
╚═══════════════════════╝

╔═ Jishnu ═══════════════╗
║ GitHub    ⇒ https://github.com/jishnucz
║ LinkedIn  ⇒ https://www.linkedin.com/in/jishnu-m-b679082b0
║ Portfolio ⇒ https://jishnu-portfolio-jishnuczs-projects.vercel.app
╚═══════════════════════╝
`
let finalText = ''
let finalStyles = []
const stylesSet = {
    letter: 'color: #ffffff; font: 400 1em monospace;',
    pipe: 'color: #D66FFF; font: 400 1em monospace;',
}
let currentStyle = null
for(let i = 0; i < text.length; i++)
{
    const char = text[i]

    const style = char.match(/[╔║═╗╚╝╔╝]/) ? 'pipe' : 'letter'
    if(style !== currentStyle)
    {
        currentStyle = style
        finalText += '%c'

        finalStyles.push(stylesSet[currentStyle])
    }
    finalText += char
}

export default [finalText, ...finalStyles]