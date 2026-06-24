import sys
from PIL import Image

try:
    img = Image.open(r"c:\Users\NXTi\.gemini\antigravity\scratch\MOBIUS2\public\horr-logo.png").convert("RGBA")
    
    # Get image dimensions
    width, height = img.size
    
    # Look at the corners to determine background color
    corners = [img.getpixel((0,0)), img.getpixel((width-1,0)), img.getpixel((0,height-1)), img.getpixel((width-1,height-1))]
    # simple heuristic: assume the first corner is the background
    bg_color = corners[0]
    
    # We want to change the foreground to orange (249, 115, 22)
    target_r, target_g, target_b = 249, 115, 22
    
    datas = img.getdata()
    new_data = []
    
    for item in datas:
        r, g, b, a = item
        # Calculate distance to background color
        dist = ((r - bg_color[0])**2 + (g - bg_color[1])**2 + (b - bg_color[2])**2)**0.5
        
        if dist < 50: # close to background
            # transparent
            new_data.append((255, 255, 255, 0))
        else:
            # Foreground. Let's colorize it orange.
            # We can use the intensity of the foreground to determine alpha or just make it solid orange.
            # For smooth edges, we can map distance to alpha if it's an edge, but let's just use solid orange.
            new_data.append((target_r, target_g, target_b, 255))
            
    img.putdata(new_data)
    img.save(r"c:\Users\NXTi\.gemini\antigravity\scratch\MOBIUS2\public\horr-logo.png", "PNG")
    print("Successfully processed the image.")
except Exception as e:
    print(f"Error: {e}")
