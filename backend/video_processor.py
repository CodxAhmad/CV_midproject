import cv2
import numpy as np

def get_default_config():
    return {
        "noise_reduction_type": "None",
        "noise_kernel_size": 3,
        "noise_intensity": 50,
        "noise_sigma": 50,
        
        "sharpen_type": "None",
        "sharpen_strength": 1.0,
        
        "contrast_type": "None",
        "clahe_clip": 2.0,
        "brightness": 0,
        "contrast": 1.0,
        
        "edge_type": "None",
        "edge_thresh1": 100,
        "edge_thresh2": 200,
        "edge_overlay": False,
        "edge_color": "White", # White, Green, Red
        
        "color_mode": "RGB",
        "saturation": 1.0,
        "hue_shift": 0,
        
        "pipeline_order": ["Noise", "Sharpen", "Contrast", "Edge"],
        "resolution": "720p", # 480p, 720p, 1080p
        "auto_enhance": False
    }

class VideoProcessor:
    def __init__(self, camera_index=0):
        self.camera_index = camera_index
        self.cap = cv2.VideoCapture(self.camera_index)
        self.configs = {
            "processed_1": get_default_config(),
            "processed_2": get_default_config()
        }
        
    def release(self):
        if self.cap and self.cap.isOpened():
            self.cap.release()

    def apply_filters(self, frame, config):
        if config["auto_enhance"]:
            # Basic auto enhance heuristic
            current = cv2.cvtColor(frame, cv2.COLOR_BGR2YUV)
            current[:,:,0] = cv2.equalizeHist(current[:,:,0])
            current = cv2.cvtColor(current, cv2.COLOR_YUV2BGR)
            blur = cv2.GaussianBlur(current, (5, 5), 0)
            current = cv2.addWeighted(current, 1.5, blur, -0.5, 0)
            return current

        current = frame.copy()

        # Resolution Resizing
        res = config.get("resolution", "720p")
        if res == "480p":
            current = cv2.resize(current, (640, 480))
        elif res == "1080p":
            current = cv2.resize(current, (1920, 1080))
        else: # 720p default
            current = cv2.resize(current, (1280, 720))

        for step in config["pipeline_order"]:
            if step == "Noise":
                nr_type = config["noise_reduction_type"]
                k = config["noise_kernel_size"]
                if k % 2 == 0: k += 1
                if nr_type == "Gaussian Blur":
                    current = cv2.GaussianBlur(current, (k, k), config["noise_sigma"])
                elif nr_type == "Median Filter":
                    current = cv2.medianBlur(current, k)
                elif nr_type == "Bilateral Filter":
                    current = cv2.bilateralFilter(current, d=9, sigmaColor=config["noise_sigma"], sigmaSpace=config["noise_sigma"])

            elif step == "Sharpen":
                stype = config["sharpen_type"]
                if stype == "Basic Kernel Sharpening":
                    kernel = np.array([[-1, -1, -1], [-1, 9, -1], [-1, -1, -1]])
                    current = cv2.filter2D(current, -1, kernel)
                elif stype == "Unsharp Masking":
                    blur = cv2.GaussianBlur(current, (5, 5), 0)
                    s = config["sharpen_strength"]
                    current = cv2.addWeighted(current, 1.0 + s, blur, -s, 0)

            elif step == "Contrast":
                ctype = config["contrast_type"]
                # apply basic contrast/brightness
                b = config["brightness"]
                c = config["contrast"]
                if b != 0 or c != 1.0:
                    current = cv2.convertScaleAbs(current, alpha=c, beta=b)

                if ctype == "Histogram Equalization":
                    yuv = cv2.cvtColor(current, cv2.COLOR_BGR2YUV)
                    yuv[:,:,0] = cv2.equalizeHist(yuv[:,:,0])
                    current = cv2.cvtColor(yuv, cv2.COLOR_YUV2BGR)
                elif ctype == "CLAHE":
                    lab = cv2.cvtColor(current, cv2.COLOR_BGR2LAB)
                    l, a, b_ch = cv2.split(lab)
                    clahe = cv2.createCLAHE(clipLimit=config["clahe_clip"], tileGridSize=(8, 8))
                    cl = clahe.apply(l)
                    current = cv2.cvtColor(cv2.merge((cl, a, b_ch)), cv2.COLOR_LAB2BGR)

            elif step == "Edge":
                etype = config["edge_type"]
                if etype != "None":
                    gray = cv2.cvtColor(current, cv2.COLOR_BGR2GRAY)
                    edges = None
                    if etype == "Canny":
                        edges = cv2.Canny(gray, config["edge_thresh1"], config["edge_thresh2"])
                    elif etype == "Sobel X":
                        edges = cv2.convertScaleAbs(cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3))
                    elif etype == "Sobel Y":
                        edges = cv2.convertScaleAbs(cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3))
                    elif etype == "Sobel Both":
                        gx = cv2.convertScaleAbs(cv2.Sobel(gray, cv2.CV_16S, 1, 0, ksize=3))
                        gy = cv2.convertScaleAbs(cv2.Sobel(gray, cv2.CV_16S, 0, 1, ksize=3))
                        edges = cv2.addWeighted(gx, 0.5, gy, 0.5, 0)
                        
                    if edges is not None:
                        if config["edge_overlay"]:
                            edges_bgr = cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)
                            if config["edge_color"] == "Green":
                                edges_bgr[np.where((edges_bgr == [255,255,255]).all(axis=2))] = [0,255,0]
                            elif config["edge_color"] == "Red":
                                edges_bgr[np.where((edges_bgr == [255,255,255]).all(axis=2))] = [0,0,255]
                            current = cv2.addWeighted(current, 0.8, edges_bgr, 0.5, 0)
                        else:
                            current = cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)

        # Color mode
        cmode = config["color_mode"]
        if cmode == "Grayscale":
            current = cv2.cvtColor(cv2.cvtColor(current, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        elif cmode == "HSV":
            current = cv2.cvtColor(current, cv2.COLOR_BGR2HSV)

        # Saturation & Hue check
        if cmode != "Grayscale" and (config["saturation"] != 1.0 or config["hue_shift"] != 0):
            hsv = cv2.cvtColor(current, cv2.COLOR_BGR2HSV).astype(np.float32)
            hsv[:,:,0] = (hsv[:,:,0] + config["hue_shift"]) % 180
            hsv[:,:,1] = np.clip(hsv[:,:,1] * config["saturation"], 0, 255)
            current = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)

        return current

    def get_frame(self):
        if not self.cap or not self.cap.isOpened():
            return None, None, None
            
        ret, frame = self.cap.read()
        if not ret:
            return None, None, None
            
        original = frame.copy()
        proc1 = self.apply_filters(frame.copy(), self.configs["processed_1"])
        proc2 = self.apply_filters(frame.copy(), self.configs["processed_2"])
        
        return original, proc1, proc2

processor = VideoProcessor()
