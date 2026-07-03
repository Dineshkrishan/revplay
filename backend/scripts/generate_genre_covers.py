import os
from PIL import Image, ImageDraw

INPUT_DIR = r"C:\storage\Projects\New folder\3\revplay\frontend\public\genres"
LOGO_PATH = r"C:\storage\Projects\New folder\3\revplay\frontend\public\logo.PNG"
OUTPUT_DIR = r"C:\storage\Projects\New folder\3\revplay\backend\uploads\genres"

os.makedirs(OUTPUT_DIR, exist_ok=True)

def get_dominant_color(img):
    img_small = img.copy()
    img_small.thumbnail((1, 1))
    return img_small.getpixel((0, 0))

def apply_gradient(img):
    dominant = get_dominant_color(img)
    width, height = img.size
    
    gradient = Image.new('RGBA', (width, height), color=0)
    draw = ImageDraw.Draw(gradient)
    
    for y in range(height):
        # Alpha goes from 0 at the top to 230 at the bottom
        alpha = int((y / height) * 230)
        # We blend into a dark version of the dominant color
        r, g, b = dominant
        dr, dg, db = int(r * 0.4), int(g * 0.4), int(b * 0.4)
        draw.line([(0, y), (width, y)], fill=(dr, dg, db, alpha))
        
    return Image.alpha_composite(img.convert('RGBA'), gradient)

print("Starting custom genre cover generation...")

for filename in os.listdir(INPUT_DIR):
    if filename.endswith(".jpg") or filename.endswith(".png") or filename.endswith(".jpeg"):
        genre = os.path.splitext(filename)[0]
        print(f"Processing {genre}...")
        try:
            img_path = os.path.join(INPUT_DIR, filename)
            base_img = Image.open(img_path).convert("RGB")
            
            # Center crop to square
            width, height = base_img.size
            min_dim = min(width, height)
            left = (width - min_dim)/2
            top = (height - min_dim)/2
            right = (width + min_dim)/2
            bottom = (height + min_dim)/2
            base_img = base_img.crop((left, top, right, bottom))
            base_img = base_img.resize((640, 640), Image.Resampling.LANCZOS)
            
            # Apply gradient based on dominant color
            combo_img = apply_gradient(base_img)
            
            # Add logo at top left
            try:
                logo = Image.open(LOGO_PATH).convert("RGBA")
                # Scale logo to 64x64
                logo.thumbnail((64, 64), Image.Resampling.LANCZOS)
                combo_img.paste(logo, (32, 32), logo)
            except Exception as e:
                print(f"Could not load logo: {e}")
                
            # Save the result
            out_path = os.path.join(OUTPUT_DIR, f"{genre}.jpg")
            combo_img.convert("RGB").save(out_path, quality=90)
            print(f"Successfully saved {genre}.jpg")
            
        except Exception as e:
            print(f"Error on {genre}: {e}")

print("Done generating covers!")
