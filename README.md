<div align="center">

# Rescue First

**When GPS disappears underground, how does a worker tell the supervisor where to look?**

[**Try the camera-free demo ↗**](https://rescue-first-zeta.vercel.app/core.html) &nbsp; · &nbsp; [**Open the 3D experience ↗**](https://rescue-first-zeta.vercel.app/) &nbsp; · &nbsp; [**Jump to the rescue demo ↗**](https://rescue-first-zeta.vercel.app/#room) &nbsp; · &nbsp; [Run locally](#run-locally)

[![Yellow hard hat with a clip-on camera, side controls and rear radio module](docs/helmet.jpg)](https://rescue-first-zeta.vercel.app/)

</div>

Arjun walks into a tunnel. His supervisor’s map still shows him at the entrance because that’s where his helmet last received GPS. A few minutes later he needs help. **Where should the team start looking?**

Rescue First proposes a kit that clips onto a hard hat. Underground, the helmet reads a nearby wall marker and sends the zone name to a supervisor by radio. Arjun can switch off his camera and still share his location.

> **Project stage** · Interactive browser prototype. The helmet, tunnel, camera views, radio links and emergency messages are simulated. The demo uses no personal location or camera data and contacts no emergency service. Physical performance and helmet compatibility remain unverified.

## Take charge of a six-person shift

[Take the four-question shift challenge →](https://rescue-first-zeta.vercel.app/crew.html#drill) · [Explore why a 99% average can hide a weak route →](https://rescue-first-zeta.vercel.app/investors#evidence)

[Choose a story](https://rescue-first-zeta.vercel.app/crew.html) and follow the yellow button. Try **Two alerts** to answer Arjun and Kiran separately, then start **Evacuation**. A name only counts when the person checks in at the meeting point. The six fictional workers share one browser simulation. No live devices or accounts are connected.

[Investor brief and proposed validation costs](https://rescue-first-zeta.vercel.app/investors)

## What we plan to build first

**Core** is the proposed camera-free experiment. [Simulate a lost reply](https://rescue-first-zeta.vercel.app/core.html). **Vision** is the future helmet concept illustrated below. Neither is a field-tested product.

## Try the rescue in under a minute

[Start with Arjun outside the tunnel →](https://rescue-first-zeta.vercel.app/#room)

| Your role | What to do | What to watch |
| :--- | :--- | :--- |
| **1 · Worker** | Select **Enter tunnel**. | The supervisor sees the last outdoor position while the helmet waits 15 seconds for GPS to return. |
| **2 · Worker** | Select **Turn camera off**. | The picture disappears. When the wait ends, the supervisor sees **B3**, the approximate zone near a wall marker. |
| **3 · Worker** | Hold the red **SOS** button for 1.5 seconds, or use the two-tap option. | The emergency override powers the camera back on. The helmet sends a short distress message and repeats it every two seconds. |
| **4 · Supervisor** | Select **Confirm receipt**. | The repeats stop. Confirmation means someone received the alert. It does not establish that help has arrived. Use **Reset** to end the scenario. |

![The supervisor sees zone B3 while Arjun’s camera is switched off](docs/zone.jpg)

## How the message travels

**Wall marker → Helmet → Radio relay → Supervisor**

| Part | What it does |
| :--- | :--- |
| **Wall marker** | A small Bluetooth transmitter, also called a beacon, repeatedly announces its zone name, such as B3. |
| **Helmet** | Reads the marker and pairs the zone with the worker’s ID. The marker gives an area to search, not precise coordinates. |
| **Radio relay** | A device along the route forwards short messages toward the control room. The proposed LoRa radio link carries location and alerts. Underground video stays on the helmet. |
| **Supervisor** | Monitors workers from the control room, sees incoming alerts and confirms receipt. The demo puts both perspectives on one screen. |

### Try breaking the connection

Open **What if a device fails?** after entering the tunnel. Try one change at a time.

- **Turn off the wall marker.** The supervisor loses the current zone. Arjun can still send an SOS if the radio path works.
- **Turn off the radio relay, then send an SOS.** The helmet cannot deliver it. Restore the relay and watch the next retry reach the supervisor.
- **Return outside before 15 seconds.** GPS returns and the switch to wall markers is cancelled. The delay applies to location switching. An SOS can be triggered immediately.

![Emergency override restores the local camera preview and the supervisor receives Arjun’s SOS](docs/alert.jpg)

## The proposed hardware

| [![Separated helmet components](docs/parts.jpg)](docs/parts.jpg) | [![Inside the 3D tunnel with numbered wall markers](docs/tunnel.jpg)](docs/tunnel.jpg) |
| :--- | :--- |
| **On the helmet** · Scroll to separate and reassemble the three modules. Drag to inspect the shell. | **On site** · The view moves through the lens into a tunnel equipped with markers and radios. |

- **Front camera bar** · Camera, work lights and a visible camera-on indicator.
- **Side controls** · An amber privacy switch and a guarded red SOS button designed to feel different through gloves.
- **Rear core** · Battery, local storage, satellite receiver and radios.

The kit depends on installed markers and a working communication path. An unequipped tunnel cannot provide the same experience. The proposed camera power cut also means there is no footage from the time the camera was off.

## What we still need to prove

The browser demonstrates the interaction and timing rules. It cannot measure signal coverage, battery life or the effect of a mount on a hard hat.

| Question | First experiment | Evidence to report |
| :--- | :--- | :--- |
| Can we identify the right zone? | Walk a marked route in both directions, including boundaries between markers. | Correct, wrong and unknown zones, plus the age of each reading. |
| Does an SOS get through? | Send test alerts on straight sections and around corners. Disconnect and restore a relay. | Delivered alerts out of attempts, delivery times, missed messages and duplicates. |
| Can workers trust the controls? | Test gloved operation on a bench and verify that privacy actually cuts camera power. | Accidental triggers, missed presses, power measurements and restart delay. |
| Is the hardware practical? | Weigh the full kit, measure runtime and review the proposed mounts with helmet manufacturers. | Installed weight, measured runtime and model-specific compatibility findings. |

## Run locally

Download the [standalone HTML file](https://raw.githubusercontent.com/chakradharreddy141-netizen/rescue-first/main/public/index.html), save it as index.html and open it in a WebGL2-capable browser. The graphics and simulation run locally.

<details>
<summary><strong>Developer setup and browser tests</strong></summary>

The site uses Three.js for the 3D scenes, JavaScript for the simulator, esbuild for packaging and Playwright for browser tests.

~~~sh
git clone https://github.com/chakradharreddy141-netizen/rescue-first.git
cd rescue-first/src
npm ci
node build.cjs
node test.cjs
node review-test.cjs
~~~

The test script requires Microsoft Edge. It checks scroll positions, mobile layouts, short and sustained SOS presses, failed delivery, retry and confirmation.

| Source | Responsibility |
| :--- | :--- |
| [model.js](src/model.js) | Helmet geometry, materials and separate moving parts |
| [viewer.js](src/viewer.js) · [tunnel.js](src/tunnel.js) | Scroll choreography, camera and tunnel lighting |
| [simulator.js](src/simulator.js) | Privacy, location, alert timing and supervisor actions |
| [room.html](src/room.html) · [field.css](src/field.css) | Guided demo and responsive layout |

The standalone Core experience is maintained directly in public/core.html, public/core.css and public/core.js. The public investor brief is in public/investors.html with calculations in public/investors.js. The cost assumptions are in public/bench.csv.

Commit the regenerated public/index.html with source changes. Vercel serves the public directory from main.

</details>
