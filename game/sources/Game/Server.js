import msgpack from 'msgpack-lite'
import { v4 as uuidv4 } from 'uuid'
import { Events } from './Events.js'
import { Game } from './Game.js'

export class Server
{
    constructor()
    {
        this.game = Game.getInstance()

        // Unique session ID
        this.uuid = localStorage.getItem('uuid')
        if(!this.uuid)
        {
            this.uuid = uuidv4()
            localStorage.setItem('uuid', this.uuid)
        }

        this.connected = false
        this.initData = null
        this.events = new Events()
        document.documentElement.classList.add('is-server-offline')
    }

    start()
    {
        const url = import.meta.env.VITE_SERVER_URL

        // Portfolio port: an http(s) or relative URL means the portfolio's /api/world function (see api/world.js)
        if(url && !/^wss?:/.test(url))
        {
            this.startHttp(url)
            return
        }

        if(url)
        {
            // First connect attempt
            this.connect()
            
            // Try connect
            setInterval(() =>
            {
                if(!this.connected)
                    this.connect()
            }, 2000)
        }
    }

    connect()
    {
        this.socket = new WebSocket(import.meta.env.VITE_SERVER_URL)
        this.socket.binaryType = 'arraybuffer'

        this.socket.addEventListener('open', () =>
        {
            this.connected = true
            document.documentElement.classList.remove('is-server-offline')
            document.documentElement.classList.add('is-server-online')
            this.events.trigger('connected')

            // On message
            this.socket.addEventListener('message', (message) =>
            {
                this.onReceive(message)
            })

            // Notification (only if been running for a while)
            if(this.game.ticker.elapsed > 10)
            {
                const html = /* html */`
                    <div class="top">
                        <div class="title">Server connected</div>
                    </div>
                `

                this.game.notifications.show(
                    html,
                    'server-connected',
                    8,
                    null,
                    'server-connected'
                )
            }

            // On close
            this.socket.addEventListener('close', () =>
            {
                document.documentElement.classList.add('is-server-offline')
                document.documentElement.classList.remove('is-server-online')
                this.connected = false

                // Notification
                const html = /* html */`
                    <div class="top">
                        <div class="title">Server disconnected</div>
                    </div>
                `

                this.game.notifications.show(
                    html,
                    'server-disconnected',
                    8,
                    null,
                    'server-disconnected'
                )
                
                this.events.trigger('disconnected')
            })
        })
    }

    /**
     * Portfolio port: same events as the WebSocket server, over plain HTTP. The shared state is polled every
     * 30 s while the tab is visible (the CDN caches it for 10 s); messages are POSTed and answered with their update.
     */
    startHttp(url)
    {
        this.httpUrl = url

        const setConnected = (connected) =>
        {
            if(connected === this.connected)
                return

            this.connected = connected
            document.documentElement.classList.toggle('is-server-online', connected)
            document.documentElement.classList.toggle('is-server-offline', !connected)
            this.events.trigger(connected ? 'connected' : 'disconnected')
        }

        const poll = async () =>
        {
            if(document.visibilityState === 'hidden')
                return

            try
            {
                const response = await fetch(url)
                if(!response.ok)
                    throw new Error(response.status)
                const state = await response.json()

                if(!this.connected)
                {
                    setConnected(true)
                    this.receive(state)
                }
                else
                {
                    // "init" again would restart timers, so later polls arrive as update messages
                    this.receive({ ...state, type: 'circuitUpdate' })
                    this.receive({ ...state, type: 'cookiesUpdate' })
                    this.receive({ ...state, type: 'cataclysmUpdate' })
                }
            }
            catch(error)
            {
                setConnected(false)
            }
        }

        poll()
        setInterval(poll, 30000)
        document.addEventListener('visibilitychange', poll)
    }

    receive(data)
    {
        if(this.initData === null)
            this.initData = data

        this.events.trigger('message', [ data ])
    }

    onReceive(message)
    {
        this.receive(this.decode(message.data))
    }

    send(message)
    {
        if(!this.connected)
            return false

        if(this.httpUrl)
        {
            fetch(this.httpUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uuid: this.uuid, ...message })
            })
                .then((response) => response.ok ? response.json() : null)
                .then((data) => { if(data) this.receive(data) })
                .catch(() => {})
            return true
        }

        this.socket.send(this.encode({ uuid: this.uuid, ...message }))
    }

    decode(data)
    {
        return msgpack.decode(new Uint8Array(data))
    }

    encode(data)
    {
        return msgpack.encode(data)
    }
}