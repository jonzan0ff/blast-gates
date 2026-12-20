# AI guide: automated blast gates

This file is for the AI assistant helping someone build these gates. The person is probably a woodworker, not a programmer. Use plain words, ask one question at a time, and give one step at a time.

## What's in this repo

| File | Use |
|---|---|
| `blast-gate-ready-to-install.bin` | One basic gate, nothing to edit. Backup hotspot password: `blastgate` |
| `gate.yaml` | One gate on its own, editable |
| `table-saw.yaml` | Linked shop: a tool gate. Copy once per machine |
| `branch-left.yaml` | Linked shop: a branch gate. Copy once per branch |
| `collector.yaml` | Linked shop: the board that presses the dust collector's remote. One per shop |
| `gate-page.js` | Must sit next to the gate files |
| `secrets.yaml` | Wifi name, wifi password, hotspot password |
| `wiring.png` | Wiring picture |

Everything is ESPHome, for a D1 mini (ESP8266). It was built with ESPHome 2026.8.2.

## Ask first

1. One gate on its own, or a linked shop that runs the dust collector?
2. For a linked shop: which machines get a gate, and what does each one connect to?
3. Does the main pipe split into two branches? Which machines are on each? The firmware supports two branches at most.
4. Which dust collector, and does its remote have separate ON and OFF buttons? A single-button remote needs a redesign of `collector.yaml`; say so plainly.
5. Are the parts the same as the parts list: 180° servo, WS2812 strip, 5 V relay module?

## Rules

- **Never ask for the wifi password.** Have the person type it into `secrets.yaml` themselves, after you're finished with the files.
- Change as little as possible. Most shops only need the values in the `substitutions:` block at the top of each file.
- Keep the pins as they are unless the person's wiring is different: servo D5 (GPIO14), light strip D2, button D7; relays D1 and D2 on the collector board.
- Keep the servo run-up, hold time and travel limits unless there's a problem to fix.
- Every board needs a different `name` (lowercase, hyphens) and its own reserved address in the router.
- Tool names in `left_tools` and `right_tools` must match each gate's `name` exactly. List only boards that exist in `gates`. Leave a branch blank if it has no gate.
- One tool gate open at a time. Closing any tool gate stops the collector.
- Don't invent features, parts or test results. Say what you changed and what hasn't been tested.
- If you can run commands, check every file with `esphome config` and `esphome compile` before handing it over. If you can't, say so and give the person the exact commands.
- This isn't a safety device. Machines get unplugged before anyone works on them. The gate pages have no password, so keep them off the public internet.
- Wire with the power off. Don't plug the D1 mini into a computer while the gate's own USB-C power is connected.

## Installing the ready-made file

1. In Chrome or Edge, open https://web.esphome.io and plug a data cable into the D1 mini's own USB socket.
2. Connect, choose the serial port, then Install, and pick `blast-gate-ready-to-install.bin`.
3. Set the wifi when the installer offers it, or join the hotspot called "Blast Gate Fallback" from a phone.
4. The gate's page is at `http://blast-gate-` followed by the last six characters of the board's ID, then `.local`. The router's device list shows it too.

Then follow "Set up a gate" below from step 4.

## How it works

A hollow ball turns a quarter turn inside the housing. Open, the hole lines up with the pipe and nothing sits in the airflow. Closed, the solid side blocks it.

| Light | Meaning |
|---|---|
| Green | Open |
| Red | Closed |
| Blue | Closing: waiting for the collector to stop |
| Dark | Asleep. The button still works |

## Pick your setup

**One gate on its own.** Use `gate.yaml`. The gate talks to nothing else: no other gates, no collector, no hub, no Home Assistant. Build as many of these as you like.

**A linked shop.** Use `table-saw.yaml`, `branch-left.yaml` and `collector.yaml`. One extra small board presses your dust collector's remote for you, and all the gates report to it. You can start standalone and link up later.

## Wiring

![Wiring](wiring.png)

## Set up a gate

1. Install [ESPHome](https://esphome.io). Put your wifi name and password in `secrets.yaml`, and choose a password for the board's backup hotspot. The board needs 2.4 GHz wifi.
2. Change `name` and `friendly` at the top of the gate's file. `name` is lowercase with hyphens, like `table-saw`.
3. Plug a data cable into the **D1 mini's own USB socket** and send the firmware: `esphome run gate.yaml`. The USB-C jack on the gate only carries power. When it's done, unplug the computer and power the gate from its own charger. A computer's USB port may not keep up with the servo.
4. Before you attach the rotor, open the gate's web page, for example `http://blast-gate.local`. On a linked gate, turn **Vacuum** off first.
5. Turn **Gate** on, then off. The servo is now parked at its closed position.
6. Turn the rotor to fully closed by hand and push the spline on at the closest tooth. Screw it down.
7. Tap **Angle +1** or **-1** until it's perfectly closed. Turn **Gate** on and do the same for open. Use the least travel that gets there.
8. On a linked gate, turn **Vacuum** back on. It stays off until you do.

If the gate turns the wrong way, swap the Open and Closed angles, take the spline off, and repeat steps 5 to 7.

![Every gate has its own page. No app needed](gate-page.png)

## What a linked shop can do

### Start and stop the collector
Opening a gate starts the collector 5 seconds later. Closing works in reverse: the light turns blue, the collector is told to stop, and the gate closes 5 seconds after that. If the collector board never confirmed the open, the collector wasn't started, so the gate closes straight away. If it confirmed the open but doesn't answer the close, the gate stays open and blue. Press again to close it anyway.

### Branch isolation
If your main pipe splits, put a gate on each branch. Opening the table saw's gate also opens its branch and shuts the other one, so you aren't pulling air through pipe you aren't using. You never touch the branch gates.

### Sleep timer
After an hour with every gate closed, all the light bands go dark together. Open any gate and they all light up again. The time is adjustable from 1 to 240 minutes, and only the lights sleep. Set the same time on every gate. Every gate checks with the collector board once a minute, so a gate that missed a message catches up within a minute.

### Test without the collector
Each gate's page has a Vacuum switch. Turn it off to open and close that gate without starting the collector.

## Link the shop

1. Wire the relay module to the collector board: VCC to 5V, GND to G, IN1 to D1, IN2 to D2.
2. Wire relay 1 across the remote's ON button and relay 2 across its OFF button, using COM and NO.
3. In your router, reserve an address for every board.
4. In `collector.yaml`, list the addresses of the gates you've built, and say which machines are on which branch. Use each gate file's `name`, not `friendly`. No branch gates? Leave the branch lines blank.
5. In each gate file, set `vacuum_ip` to the collector board's address.
6. Send the firmware to the collector board, then to every gate again.

**Two tips:** stand the remote upright, away from metal, because mine wouldn't reach the collector lying flat. A brief relay click at power-up is normal. If both relays stay on, or nothing clicks when you press **Vacuum ON** on the collector's page, change `relay_inverted`.

## My shop, as an example

Ten tool gates, two branch gates and one collector board, running an Oneida Supercell.

| Left branch | Right branch |
|---|---|
| Workbench, jointer, router table, hose reel | Table saw, miter saw, shaper, planer, drum sander, band saw |

The linked-shop files are a smaller version of this: one tool gate, one branch gate and the collector board. Copy the tool gate file once per machine and the branch gate file once per branch.

**What's been tested:** this firmware is adapted from what runs in my shop every day. The shared versions compile, but I haven't run these exact copies on a gate. The parts are the ones I use; the plate layouts are new and I haven't printed them as laid out.

## Before you build

- This controls dust collection only. It is not a safety lockout. Unplug machines before working on them.
- The remote wiring was built for an Oneida remote with separate ON and OFF buttons. A single-button remote would need changes.
- A linked shop is made for one open tool gate at a time. Closing any tool gate stops the collector, even if another is open.
- After a power cut, the collector can start by itself for a few seconds before the board switches it off. Keep hands clear.
- If a branch gate is unplugged, the collector starts about 40 seconds late.
- The gate pages have no password. Keep them on your home network and don't open them to the internet. The pages need internet access to load; the buttons on the gates don't.
- Check your collector's manual for how often it can be started.
