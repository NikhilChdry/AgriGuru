import pyttsx3
import speech_recognition as sr
import tkinter as tk
from tkinter import scrolledtext, ttk
import threading
import time
import random
from PIL import Image, ImageTk
import os
import re

class AgriGuruAssistant:
    def __init__(self, root):
        self.root = root
        self.root.title("AgriGuru AI Assistant")
        self.root.geometry("500x600")
        # Set hacker-style background
        self.root.configure(bg='#000000')
        self.root.resizable(True, True)
        
        # User information
        self.user_name = None
        
        # Initialize text-to-speech engine with error handling
        try:
            self.engine = pyttsx3.init()
            # Get available voices
            voices = self.engine.getProperty('voices')
            if voices and len(voices) > 0:
                # Try to set a female voice if available, otherwise use the first available
                if len(voices) > 1:
                    try:
                        self.engine.setProperty('voice', voices[1].id)
                    except:
                        self.engine.setProperty('voice', voices[0].id)
                else:
                    self.engine.setProperty('voice', voices[0].id)
            self.engine.setProperty('rate', 150)
            self.tts_available = True
        except Exception as e:
            print(f"Text-to-speech initialization error: {e}")
            self.tts_available = False
        
        # Initialize speech recognition with error handling
        try:
            self.recognizer = sr.Recognizer()
            self.microphone = sr.Microphone()
            self.speech_recognition_available = True
        except Exception as e:
            print(f"Speech recognition initialization error: {e}")
            self.speech_recognition_available = False
        
        # Chat history
        self.chat_history = []
        
        self.setup_ui()
        
        # Start with welcome message
        self.add_message("SYSTEM INITIALIZED. AGRI-GURU AI ONLINE. HOW CAN I ASSIST YOU?", "bot", speak=True)
        
    def setup_ui(self):
        # Header with hacker theme
        header_frame = tk.Frame(self.root, bg='#001100', height=80)
        header_frame.pack(fill=tk.X)
        header_frame.pack_propagate(False)
        
        title_label = tk.Label(header_frame, text="AGRI-GURU AI ASSISTANT", font=("Courier New", 14, "bold"), 
                              fg="#00ff00", bg='#001100')
        title_label.pack(pady=20)
        
        # Status label
        status_label = tk.Label(header_frame, text="SYSTEM: ONLINE | VOICE: ACTIVE", font=("Courier New", 8), 
                               fg="#00ff00", bg='#001100')
        status_label.place(x=10, y=55)
        
        # Chat area with hacker theme
        chat_frame = tk.Frame(self.root, bg='#000000')
        chat_frame.pack(fill=tk.BOTH, expand=True, padx=10, pady=10)
        
        self.chat_area = scrolledtext.ScrolledText(chat_frame, wrap=tk.WORD, width=50, height=20,
                                                  font=("Courier New", 10), bg='#000000', fg='#00ff00',
                                                  relief=tk.FLAT, bd=2, insertbackground='#00ff00')
        self.chat_area.pack(fill=tk.BOTH, expand=True)
        self.chat_area.config(state=tk.DISABLED)
        
        # Configure tags for different text styles
        self.chat_area.tag_config("user_tag", foreground="#00ffff")
        self.chat_area.tag_config("bot_tag", foreground="#00ff00")
        self.chat_area.tag_config("typing", foreground="#00aa00")
        self.chat_area.tag_config("system", foreground="#ff6600")
        
        # Input area
        input_frame = tk.Frame(self.root, bg='#000000')
        input_frame.pack(fill=tk.X, padx=10, pady=10)
        
        self.input_field = tk.Entry(input_frame, font=("Courier New", 10), relief=tk.FLAT, bd=2,
                                   bg='#001100', fg='#00ff00', insertbackground='#00ff00')
        self.input_field.pack(side=tk.LEFT, fill=tk.X, expand=True, padx=(0, 5))
        self.input_field.bind("<Return>", self.send_message)
        
        # Voice button (only if speech recognition is available)
        if self.speech_recognition_available:
            voice_btn = tk.Button(input_frame, text="🎤", font=("Arial", 14), command=self.start_listening,
                                 bg='#003300', fg='#00ff00', relief=tk.FLAT, width=3)
            voice_btn.pack(side=tk.RIGHT, padx=(5, 0))
        else:
            # Show disabled voice button
            voice_btn = tk.Button(input_frame, text="🎤", font=("Arial", 14), 
                                 bg='#002200', fg='#007700', relief=tk.FLAT, width=3, state=tk.DISABLED)
            voice_btn.pack(side=tk.RIGHT, padx=(5, 0))
            self.add_message("VOICE INPUT: DISABLED", "system")
        
        # Send button
        send_btn = tk.Button(input_frame, text="SEND", font=("Courier New", 9, "bold"), command=self.send_message,
                            bg='#003300', fg='#00ff00', relief=tk.FLAT)
        send_btn.pack(side=tk.RIGHT)
        
        # Suggestion chips
        self.suggestion_frame = tk.Frame(self.root, bg='#000000')
        self.suggestion_frame.pack(fill=tk.X, padx=10, pady=(0, 10))
        
        suggestions = ["CROP ADVICE", "WEATHER", "SOIL HEALTH", "PEST CONTROL"]
        for suggestion in suggestions:
            btn = tk.Button(self.suggestion_frame, text=suggestion, font=("Courier New", 8),
                           command=lambda s=suggestion: self.suggestion_selected(s),
                           bg='#002200', fg='#00ff00', relief=tk.FLAT)
            btn.pack(side=tk.LEFT, padx=5)
    
    def add_message(self, message, sender, speak=False):
        self.chat_area.config(state=tk.NORMAL)
        
        if sender == "user":
            self.chat_area.insert(tk.END, "USER: ", "user_tag")
            self.chat_area.insert(tk.END, message + "\n\n")
        elif sender == "system":
            self.chat_area.insert(tk.END, "SYSTEM: ", "system")
            self.chat_area.insert(tk.END, message + "\n\n")
        else:
            self.chat_area.insert(tk.END, "AGRI-GURU: ", "bot_tag")
            self.chat_area.insert(tk.END, message + "\n\n")
            
        self.chat_area.config(state=tk.DISABLED)
        self.chat_area.see(tk.END)
        
        # Store in chat history
        self.chat_history.append({"sender": sender, "message": message})
        
        # Speak if it's from bot or explicitly requested
        if (sender == "bot" or speak) and self.tts_available:
            self.speak(message)
    
    def send_message(self, event=None):
        message = self.input_field.get().strip()
        if message:
            self.input_field.delete(0, tk.END)
            self.add_message(message, "user")
            self.respond_to_message(message)
    
    def start_listening(self):
        if self.speech_recognition_available:
            threading.Thread(target=self.voice_input, daemon=True).start()
        else:
            self.add_message("VOICE INPUT NOT AVAILABLE", "system")
    
    def voice_input(self):
        try:
            with self.microphone as source:
                self.recognizer.adjust_for_ambient_noise(source)
                self.add_message("LISTENING...", "system")
                
                try:
                    audio = self.recognizer.listen(source, timeout=5)
                    text = self.recognizer.recognize_google(audio)
                    self.add_message(text, "user")
                    self.respond_to_message(text)
                except sr.UnknownValueError:
                    self.add_message("AUDIO NOT RECOGNIZED. PLEASE TRY AGAIN.", "bot", speak=True)
                except sr.RequestError:
                    self.add_message("SPEECH SERVICE UNAVAILABLE.", "bot", speak=True)
                except sr.WaitTimeoutError:
                    self.add_message("NO AUDIO DETECTED. PLEASE TRY AGAIN.", "bot", speak=True)
        except OSError:
            self.add_message("MICROPHONE NOT DETECTED.", "bot", speak=True)
    
    def respond_to_message(self, message):
        # Show typing indicator
        self.show_typing_indicator()
        
        # Process after a short delay to simulate thinking
        self.root.after(1500, lambda: self.process_message(message))
    
    def show_typing_indicator(self):
        self.chat_area.config(state=tk.NORMAL)
        self.chat_area.insert(tk.END, "AGRI-GURU IS PROCESSING...\n", "typing")
        self.chat_area.config(state=tk.DISABLED)
        self.chat_area.see(tk.END)
    
    def remove_typing_indicator(self):
        self.chat_area.config(state=tk.NORMAL)
        # Remove the last line (typing indicator)
        self.chat_area.delete("end-2l", "end-1l")
        self.chat_area.config(state=tk.DISABLED)
    
    def process_message(self, message):
        # Remove typing indicator
        self.remove_typing_indicator()
        
        # Process the message and generate response
        lower_message = message.lower()
        response = self.generate_response(lower_message)
        
        # Add the response
        self.add_message(response, "bot", speak=True)
    
    def generate_response(self, message):
        # Extract name if provided
        name_match = re.search(r'my name is (\w+)', message)
        if name_match and not self.user_name:
            self.user_name = name_match.group(1).capitalize()
            return f"HELLO {self.user_name}! HOW ARE YOU? WOULD YOU LIKE TO ACCESS YOUR FARM SYSTEMS?"
        
        # Greetings
        if any(word in message for word in ['hello', 'hi', 'hey', 'hlo']):
            if self.user_name:
                return f"HELLO {self.user_name}! HOW ARE YOU? WOULD YOU LIKE TO ACCESS YOUR FARM SYSTEMS?"
            else:
                return "HELLO! I'M AGRI-GURU AI. WHAT'S YOUR IDENTITY?"
        
        # Response to "how are you"
        elif any(word in message for word in ['how are you', 'how do you do']):
            return "SYSTEM STATUS: OPTIMAL. READY TO ASSIST WITH AGRICULTURAL OPERATIONS."
        
        # Response to "yes" after name introduction
        elif 'yes' in message and self.user_name and any(word in message for word in ['farm', 'access', 'system']):
            return f"AFFIRMATIVE {self.user_name}! ACCESSING FARM SYSTEMS. HOW CAN I ASSIST? YOU CAN REQUEST WEATHER DATA, CROP ANALYSIS, OR PEST REPORTS."
        
        # Weather inquiries
        elif any(word in message for word in ['weather', 'rain', 'temperature', 'forecast']):
            weather_info = (
                "ACCESSING WEATHER SYSTEMS...\n"
                "CURRENT CONDITIONS: TEMPERATURE 25°C, HUMIDITY 65%\n"
                "FORECAST: 30% PROBABILITY OF PRECIPITATION IN NEXT 24 HOURS\n"
                "RECOMMENDATION: CONDITIONS OPTIMAL FOR MOST CROPS. IRRIGATION MAY NOT BE NECESSARY."
            )
            return weather_info
        
        # Farm status inquiries
        elif any(phrase in message for phrase in ['how is my farm', 'farm status', 'farm condition', 'check my farm']):
            return "ACCESSING FARM STATUS...\nSYSTEMS NOMINAL. FOR DETAILED ANALYSIS, PLEASE SPECIFY:\n\n• CROP TYPES AND GROWTH STAGES\n• RECENT WEATHER PATTERNS\n• SOIL MOISTURE LEVELS\n• ANY ANOMALIES DETECTED\n\nEXAMPLE: 'TOMATOES SHOWING YELLOW LEAVES'"
        
        # Crop advice
        elif any(word in message for word in ['crop', 'plant', 'grow', 'harvest']):
            return "CROP DATABASE ACCESSED. OPTIMAL SELECTIONS DEPEND ON:\n\n• SOIL TYPE AND PH LEVELS\n• LOCAL CLIMATE CONDITIONS\n• WATER AVAILABILITY\n• MARKET DEMAND\n\nCURRENT RECOMMENDATION: TOMATOES, CUCUMBERS, LEAFY GREENS. SPECIFY CROP FOR DETAILED ANALYSIS."
        
        # Pest or disease issues
        elif any(word in message for word in ['pest', 'disease', 'insect', 'bug']):
            return "PEST MANAGEMENT PROTOCOLS INITIATED. STANDARD PROCEDURES:\n\n• REGULAR MONITORING AND EARLY DETECTION\n• BIOLOGICAL CONTROLS (NATURAL PREDATORS)\n• ORGANIC TREATMENTS PRIMARY\n• CHEMICAL INTERVENTION ONLY IF NECESSARY\n\nDESCRIBE SPECIFIC ISSUE FOR TARGETED RESPONSE: E.G., 'HOLES IN LEAVES' OR 'WHITE POWDER ON CROPS'"
        
        # Soil questions
        elif any(word in message for word in ['soil', 'fertilizer', 'compost', 'nutrient']):
            return "SOIL ANALYSIS MODULE ENGAGED. KEY PARAMETERS:\n\n• REGULAR SOIL TESTING (RECOMMENDED: EVERY SEASON)\n• MAINTAIN PH 6.0-7.0 FOR MOST CROPS\n• ORGANIC MATTER ENRICHMENT VIA COMPOST\n• TARGETED NUTRIENT SUPPLEMENTATION\n\nHAVE YOU CONDUCTED RECENT SOIL TESTING? I CAN INTERPRET RESULTS."
        
        # Irrigation questions
        elif any(word in message for word in ['water', 'irrigation', 'rainfall', 'drought']):
            return "WATER MANAGEMENT SYSTEMS ONLINE. RECOMMENDATIONS:\n\n• IRRIGATE DURING EARLY MORNING HOURS\n• IMPLEMENT DRIP SYSTEMS FOR EFFICIENCY\n• MONITOR SOIL MOISTURE REGULARLY\n• RAINWATER HARVESTING RECOMMENDED\n\nCURRENT IRRIGATION PROTOCOL? I CAN OPTIMIZE YOUR SYSTEM."
        
        # Default response
        else:
            return "COMMAND RECOGNIZED. HOW CAN I ASSIST WITH YOUR AGRICULTURAL OPERATIONS?\n\nAVAILABLE MODULES:\n• CROP SELECTION AND ROTATION PLANNING\n• SOIL HEALTH AND FERTILIZATION STRATEGIES\n• PEST AND DISEASE IDENTIFICATION\n• IRRIGATION OPTIMIZATION\n• WEATHER ANALYSIS AND SEASONAL PLANNING\n• HARVESTING AND POST-HARVEST PROTOCOLS\n\nSPECIFY YOUR REQUIREMENTS OR USE VOICE INPUT."
    
    def suggestion_selected(self, suggestion):
        self.input_field.delete(0, tk.END)
        self.input_field.insert(0, suggestion.lower())
        self.send_message()
    
    def speak(self, text):
        # Speak the text in a separate thread to avoid blocking the UI
        def speak_thread():
            try:
                # Stop any current speech
                self.engine.stop()
                # Say the new text
                self.engine.say(text)
                self.engine.runAndWait()
            except Exception as e:
                print(f"Text-to-speech error: {e}")
                # If TTS fails, disable it to prevent further attempts
                self.tts_available = False
        
        # Start the speech thread
        threading.Thread(target=speak_thread, daemon=True).start()

if __name__ == "__main__":
    root = tk.Tk()
    app = AgriGuruAssistant(root)
    root.mainloop()