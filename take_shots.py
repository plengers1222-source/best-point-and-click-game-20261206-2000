import os
import subprocess
import time
import urllib.request
from PIL import Image, ImageStat

def main():
    os.makedirs('screenshots', exist_ok=True)
    
    # Start server
    server = subprocess.Popen(['node', 'serve.ts'], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    
    # Wait for server
    url_base = 'http://localhost:8080'
    ready = False
    for _ in range(30):
        try:
            with urllib.request.urlopen(url_base) as resp:
                if resp.status == 200:
                    ready = True
                    break
        except Exception:
            time.sleep(0.2)
            
    if not ready:
        server.terminate()
        print("ERROR: Server failed to start")
        exit(1)
        
    chromium_path = os.path.expanduser('~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')
    
    shots = [
        ('1-start.jpg', 'http://localhost:8080/?shot=start&seed=1'),
        ('2-play.jpg', 'http://localhost:8080/?shot=play&seed=1'),
        ('3-end.jpg', 'http://localhost:8080/?shot=end&seed=1'),
    ]
    
    images = []
    
    try:
        for name, url in shots:
            png_name = name.replace('.jpg', '.png')
            cmd = [
                chromium_path,
                '--headless=new',
                '--no-sandbox',
                '--disable-gpu',
                '--hide-scrollbars',
                '--virtual-time-budget=6000',
                '--window-size=1280,720',
                f'--screenshot={png_name}',
                url
            ]
            print(f"Taking screenshot {name}...")
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode != 0:
                print(f"Chromium stderr: {res.stderr}")
                
            if not os.path.exists(png_name):
                print(f"ERROR: Screenshot PNG {png_name} was not created.")
                exit(1)
                
            # Open and convert to JPEG
            img = Image.open(png_name).convert('RGB')
            
            # Check non-blank / stddev
            stat = ImageStat.Stat(img)
            stddev = sum(stat.stddev) / len(stat.stddev)
            print(f"{name} stddev: {stddev}")
            if stddev < 1.0:
                print(f"ERROR: Screenshot {name} appears blank (stddev {stddev}).")
                exit(1)
                
            jpg_path = os.path.join('screenshots', name)
            
            # Try quality 82 first, then 70 if needed
            quality = 82
            img.save(jpg_path, 'JPEG', quality=quality)
            size = os.path.getsize(jpg_path)
            print(f"{name} size at q={quality}: {size} bytes")
            
            if size > 262144:
                quality = 70
                img.save(jpg_path, 'JPEG', quality=quality)
                size = os.path.getsize(jpg_path)
                print(f"{name} size at q={quality}: {size} bytes")
                
            if size > 262144:
                print(f"ERROR: Screenshot {name} exceeds 256 KiB even at quality 70 ({size} bytes).")
                exit(1)
                
            images.append((name, img))
            os.remove(png_name)
            
        # Verify shots differ from each other
        # Compare pixel data or hash
        import numpy as np
        # Or simple check using PIL diff
        from PIL import ImageChops
        
        diff_1_2 = ImageChops.difference(images[0][1], images[1][1])
        diff_2_3 = ImageChops.difference(images[1][1], images[2][1])
        diff_1_3 = ImageChops.difference(images[0][1], images[2][1])
        
        stat_1_2 = ImageStat.Stat(diff_1_2).rms[0]
        stat_2_3 = ImageStat.Stat(diff_2_3).rms[0]
        stat_1_3 = ImageStat.Stat(diff_1_3).rms[0]
        
        print(f"Diff RMS (1 vs 2): {stat_1_2}")
        print(f"Diff RMS (2 vs 3): {stat_2_3}")
        print(f"Diff RMS (1 vs 3): {stat_1_3}")
        
        if stat_1_2 < 1.0 or stat_2_3 < 1.0 or stat_1_3 < 1.0:
            print("ERROR: Screenshots are identical or insufficiently different!")
            exit(1)
            
        print("All screenshots successfully captured, validated, and converted.")
        
    finally:
        server.terminate()
        server.wait()

if __name__ == '__main__':
    main()
