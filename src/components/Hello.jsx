import { useEffect, useState } from "react";
import "./Hello.css";

/**
 * Hello Component
 * 
 * Animation Timeline:
 * 1. 0-2.1s: Waiting
 * 2. 2.1-11.1s: "Hello" fades in and scales up (9s)
 * 3. 11.1-14.1s: "Hello" fades out (3s)
 * 4. 14.4-18s: "What is your name?" falls from top (3.6s)
 * 5. 18-20s: Words stay visible (2s)
 * 6. 20-23.6s: Words fall down off screen (3.6s)
 * 7. 21s: Text input box appears
 * 8. After Enter: Box fades out, then "Nice to meet you, Name!" appears
 */
export default function Hello() {
  // ===== STATE MANAGEMENT =====
  
  // Hello text animation states
  const [visible, setVisible] = useState(false); // Controls "Hello" fade in
  const [fadeOut, setFadeOut] = useState(false); // Controls "Hello" fade out
  
  // First sentence ("What is your name?") states
  const [showSentence, setShowSentence] = useState(false); // Triggers falling animation
  const [fallDown, setFallDown] = useState(false); // Makes words fall off screen
  
  // Text input box states
  const [showTextBox, setShowTextBox] = useState(false); // Shows input box
  const [hideTextBox, setHideTextBox] = useState(false); // Hides input box
  const [name, setName] = useState(""); // Stores user's name
  
  // Second sentence ("Nice to meet you, Name!") states
  const [showSecondSentence, setShowSecondSentence] = useState(false); // Shows "Nice to meet you,"
  const [showNameFirst, setShowNameFirst] = useState(false); // Shows name first
  const [fallDownSecond, setFallDownSecond] = useState(false); // Makes second sentence fall (unused)
  
  // ===== SENTENCE DATA =====
  
  // First question words
  const words = ["What", "is", "your", "name?"];
  
  /**
   * Build second sentence with user's name
   * Format: "Nice to meet you, [Name]!"
   * Name is auto-capitalized
   */
  const getSecondWords = () => {
    const userName = sessionStorage.getItem("userName") || name;
    // Capitalize first letter of name
    const capitalizedName = userName.charAt(0).toUpperCase() + userName.slice(1);
    return ["Nice", "to", "meet", "you,", capitalizedName + "!"];
  };

  // ===== EVENT HANDLERS =====
  
  /**
   * Handle Enter key press in text input
   * - Saves name to sessionStorage (cleared on refresh)
   * - Hides text box
   * - Shows name falling first, then rest of sentence
   */
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && name.trim()) {
      // Save name to sessionStorage (deleted on refresh/close)
      sessionStorage.setItem("userName", name.trim());
      
      // Hide text box slowly (1.5s fade)
      setHideTextBox(true);
      
      // Show name first after text box disappears (1.5s fade + 0.5s delay = 2s)
      setTimeout(() => setShowNameFirst(true), 2000);
      
      // Show rest of sentence after name appears (2s + 3.6s fall + 0.5s delay = 6.1s)
      setTimeout(() => setShowSecondSentence(true), 6100);
    }
  };

  // ===== ANIMATION TIMELINE (useEffect hooks) =====
  
  // Step 1: Show "Hello" text after 2.1 seconds
  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 2100);
    return () => clearTimeout(showTimer);
  }, []);

  // Step 2: Start "Hello" fade out after transition completes (2.1s + 9s = 11.1s)
  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 11100);
    return () => clearTimeout(fadeTimer);
  }, []);

  // Step 3: Show falling sentence after "Hello" fades out (11.1s + 3s = 14.4s)
  useEffect(() => {
    const sentenceTimer = setTimeout(() => setShowSentence(true), 14400);
    return () => clearTimeout(sentenceTimer);
  }, []);

  // Step 4: Make words fall down after staying for 2 seconds (14.4s + 3.6s + 2s = 20s)
  useEffect(() => {
    const fallTimer = setTimeout(() => setFallDown(true), 20000);
    return () => clearTimeout(fallTimer);
  }, []);

  // Step 5: Show text box with delay after words start falling (20s + 1s delay = 21s)
  useEffect(() => {
    const textBoxTimer = setTimeout(() => setShowTextBox(true), 21000);
    return () => clearTimeout(textBoxTimer);
  }, []);

  // ===== RENDER =====
  
  return (
    <>
      {/* ===== HELLO TEXT ===== */}
      <h2 className={`hello-text ${visible ? "show" : ""} ${fadeOut ? "fade-out" : ""}`}>
        Hello
      </h2>
      
      {/* ===== FIRST SENTENCE: "What is your name?" ===== */}
      <div className="sentence-container">
        {words.map((word, i) => (
          <span
            key={i}
            className={`falling-word ${showSentence ? "drop" : ""} ${fallDown ? "fall-down" : ""}`}
            style={{ transitionDelay: `${i * 0.4}s` }} // Each word delays by 0.4s
          >
            {word}
          </span>
        ))}
      </div>
      
      {/* ===== TEXT INPUT BOX ===== */}
      <div className={`name-box-container ${showTextBox ? "show-box" : ""} ${hideTextBox ? "hide-box" : ""}`}>
        <input
          type="text"
          className="name-input"
          placeholder="Type your name..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleKeyPress(e)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck="false"
        />
      </div>

      {/* ===== SECOND SENTENCE: "Nice to meet you, Name!" ===== */}
      {/* Name falls from top, other words fade in */}
      <div className="sentence-container second-sentence">
        {getSecondWords().map((word, i) => {
          // Last word (name!) falls from top, others fade in
          const isName = i === 4; // Name is at index 4 (last position)
          const shouldShow = isName ? showNameFirst : showSecondSentence;
          const delay = isName ? 0 : i * 0.4; // Name has no delay, others stagger
          const wordClass = isName ? "falling-word" : "fade-word"; // Different animation
          
          return (
            <span
              key={i}
              className={`${wordClass} ${shouldShow ? "drop" : ""} ${fallDownSecond ? "fall-down" : ""}`}
              style={{ transitionDelay: `${delay}s` }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </>
  );
}
