import { useState, useEffect } from "react";
//TODO fix time display to copy google stopwatch, only show hours if > 0, only show minutes if > 0, etc.

export default function Stopwatch() {
  //declare variables and state
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [startTime, setStartTime] = useState(0); 
  const [accumulatedTime, setAccumulatedTime] = useState(0);
  const [hydrated, setHydrated] = useState(false); 
  const KEY = "myapp:stopwatchState";

  // save state values on change
  useEffect(() => {
    if (!hydrated) return;

    //what is actually saved to local storage
    const snapshot = {
      timerRunning, 
      accumulatedTime, 
      startTime, 
    };

    localStorage.setItem(KEY, JSON.stringify(snapshot));
  }, [hydrated, timerRunning, accumulatedTime, startTime]);

  // load state values on startup
  useEffect(() => {
    const raw = localStorage.getItem(KEY);

    if (raw) {
      const saved = JSON.parse(raw);

      const savedRunning = typeof saved.timerRunning === "boolean" ? saved.timerRunning : false;
      const savedAccumulated = typeof saved.accumulatedTime === "number" ? saved.accumulatedTime : 0;
      const savedStart = typeof saved.startTime === "number" ? saved.startTime : 0;

      setTimerRunning(savedRunning);
      setAccumulatedTime(savedAccumulated);
      setStartTime(savedStart);
    }
    setHydrated(true); //load first before saving is enabled
  }, []); //empty dependency array means run once on mount

  //sync across multiple tabs/windows
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      // Ignore unrelated keys and deletions
      if (e.key !== KEY) return;
      if (!e.newValue) return;

      // Parse and apply the new state
      const saved = JSON.parse(e.newValue);
      setTimerRunning(saved.timerRunning);
      setStartTime(saved.startTime);
      setAccumulatedTime(saved.accumulatedTime);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  //button function
  function startOrPauseTimer() {
    if (!timerRunning) { //start function
      setStartTime(Date.now());
      setTimerRunning(true);
    } else { //pause function
      setTimerRunning(false);
      setAccumulatedTime((prev) => prev + (Date.now() - startTime));
    }
  }

  //button function
  function endTimer() {
    if (timerRunning) 
    { 
      setTimerRunning(false);
    }
    setTimeElapsed(0);
    setAccumulatedTime(0);
    setStartTime(0);

    localStorage.removeItem(KEY);// clear saved state
  }

  // update elapsed time display
  useEffect(() => {
    let elapsed = 0;
    if (!timerRunning) {
      elapsed = 0; //if paused, don't add current running time
    }
    else {
      elapsed = Date.now() - startTime;
    }
    const elapsedSum = accumulatedTime + elapsed; 
    setTimeElapsed(elapsedSum); 

    if (!timerRunning) 
    {
      return;
    }
    else
    {
      //constantly update time elapsed display while running
      const interval = setInterval(() => {
        setTimeElapsed(accumulatedTime + (Date.now() - startTime));
      }, 10);
      return () => clearInterval(interval);
    }
  }, [timerRunning, startTime, accumulatedTime]);

  return (
    <div>
      <p>Time Elapsed: {Math.floor(timeElapsed/(1000*60*60)).toString().padStart(2, '0')}:{Math.floor(timeElapsed/(1000*60)).toString().padStart(2, '0')}:{Math.floor((timeElapsed/1000)%60).toString().padStart(2, '0')}:{(Math.floor(timeElapsed/10)%100).toString().padStart(2, '0')}</p>
      <button onClick={startOrPauseTimer}>Start/Pause</button>
      <button onClick={endTimer}>End Timer</button>
    </div>
  );
}