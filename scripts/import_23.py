"""Build data/intel/*.json from the 2.3 research CSVs. Raw files are never changed."""
import csv, json
R = lambda n: list(csv.DictReader(open('data/research_2_3/%s.csv' % n, encoding='utf-8-sig')))
# id|name|group|typical components|battery|stores data
T = """smartphone|Smartphones|Phones|Display, battery, motherboard, cameras, speakers, charging port, flex cables, frame, sensors|1|1
feature-phone|Feature phones|Phones|Display, keypad, battery, board, speaker|1|1
laptop|Laptops|Computers|Display, keyboard, battery, motherboard, RAM, SSD or HDD, fan, speakers, trackpad, charging connector|1|1
desktop|Desktop computers|Computers|Motherboard, processor, RAM, drives, power supply, fans|0|1
all-in-one|All-in-one computers|Computers|Display, board, RAM, drives, power supply|0|1
tablet|Tablets|Computers|Display, battery, motherboard, cameras, ports|1|1
e-reader|E-readers|Computers|E-ink display, battery, board|1|1
smartwatch|Smartwatches|Wearables|Display, battery, motherboard, sensors, charging contacts, strap, housing|1|1
fitness-band|Fitness bands|Wearables|Display, battery, board, sensors, strap|1|1
earbuds|Wireless earbuds|Audio|Left and right earbud, charging case, batteries, speakers, microphones, contacts|1|1
wired-earphones|Wired earphones|Audio|Drivers, cable, plug|0|0
headphones|Headphones|Audio|Drivers, ear pads, cable or battery|1|0
bt-speaker|Bluetooth speakers|Audio|Drivers, battery, board|1|0
home-audio|Home audio systems|Audio|Speakers, amplifier, power supply|0|0
charger|Chargers|Power|Circuit board, transformer, capacitors, connectors, enclosure|0|0
cable|Charging cables|Power|Wire, connectors|0|0
power-bank|Power banks|Power|Cells, protection board, enclosure|1|0
battery|Batteries|Power|Cells|1|0
monitor|Monitors|Displays|Panel, boards, power supply, stand|0|0
television|Televisions|Displays|Panel, boards, power supply, speakers|0|1
printer|Printers|Office|Print head, motors, boards, cartridges|0|1
scanner|Scanners|Office|Sensor bar, motors, board|0|1
camera|Digital cameras|Imaging|Sensor, lens, display, battery, card slot|1|1
video-camera|Video cameras|Imaging|Sensor, lens, display, battery, storage|1|1
console|Gaming consoles|Gaming|Board, storage, drive, fan, power supply|0|1
controller|Gaming controllers|Gaming|Sticks, buttons, battery, board|1|0
router|Routers|Networking|Board, antennas, power adapter|0|1
modem|Modems|Networking|Board, power adapter|0|1
switch|Networking switches|Networking|Board, ports, power supply|0|1
ext-hdd|External HDDs|Storage|Hard disk, enclosure board, cable|0|1
ext-ssd|External SSDs|Storage|SSD, enclosure board, cable|0|1
usb-storage|USB storage devices|Storage|Flash chip, controller, casing|0|1
ups|UPS systems|Power|Battery, inverter board|1|0
other|Other accessories and equipment|Other|Varies by product|0|1"""
cats = [dict(id=a, name=b, parent=c, components=d, hasBattery=e == '1', dataBearing=f == '1', dataSafeApplies=f == '1', repartsApplies=True) for a, b, c, d, e, f in (l.split('|') for l in T.split('\n'))]
devs = R('device_master')
out = dict(categories=cats, guides=R('datasafe_device_guides'), videos=R('datasafe_video_tutorials'), tutorials=R('repair_tutorials'), prices=R('component_prices'), tests=R('component_testing_methods'), providers=R('datasafe_providers'), devices=devs, variants=R('device_variants'))
for k, v in out.items(): json.dump(v, open('data/intel/%s.json' % k, 'w'), indent=1)
print({k: len(v) for k, v in out.items()})
