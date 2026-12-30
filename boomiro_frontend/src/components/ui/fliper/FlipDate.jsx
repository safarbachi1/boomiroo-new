'use client';
import { useEffect, useRef } from 'react';

function FlipDate({ targetDate, idPrefix }) {
  // Store previous values to compare against
  const prevValues = useRef({
    days: { tens: -1, ones: -1 },
    hours: { tens: -1, ones: -1 },
    minutes: { tens: -1, ones: -1 },
    seconds: { tens: -1, ones: -1 },
  });

  // Using regular functions instead of callbacks for better performance
  function getTimeSegmentElements(segmentElement) {
    const segmentDisplay = segmentElement.querySelector('.segment-display');
    const segmentDisplayTop = segmentDisplay.querySelector('.segment-display-top');
    const segmentDisplayBottom = segmentDisplay.querySelector('.segment-display-bottom');

    const segmentOverlay = segmentDisplay.querySelector('.segment-overlay');
    const segmentOverlayTop = segmentOverlay.querySelector('.segment-overlay-top');
    const segmentOverlayBottom = segmentOverlay.querySelector('.segment-overlay-bottom');

    return {
      segmentDisplayTop,
      segmentDisplayBottom,
      segmentOverlay,
      segmentOverlayTop,
      segmentOverlayBottom,
    };
  }

  function updateSegmentValues(displayElement, overlayElement, value) {
    displayElement.textContent = value;
    overlayElement.textContent = value;
  }

  function updateTimeSegment(segmentElement, timeValue, position, sectionName) {
    const segmentElements = getTimeSegmentElements(segmentElement);

    // Check if the value has actually changed
    const prevSectionValues = prevValues.current[sectionName];
    const prevValue = position === 0 ? prevSectionValues.tens : prevSectionValues.ones;

    // Only animate if the value has changed
    if (prevValue === timeValue) {
      return;
    }

    // Update the previous value
    if (position === 0) {
      prevValues.current[sectionName].tens = timeValue;
    } else {
      prevValues.current[sectionName].ones = timeValue;
    }

    segmentElements.segmentOverlay.classList.add('flip');

    updateSegmentValues(
      segmentElements.segmentDisplayTop,
      segmentElements.segmentOverlayBottom,
      timeValue,
    );

    function finishAnimation() {
      segmentElements.segmentOverlay.classList.remove('flip');
      updateSegmentValues(
        segmentElements.segmentDisplayBottom,
        segmentElements.segmentOverlayTop,
        timeValue,
      );

      this.removeEventListener('animationend', finishAnimation);
    }

    segmentElements.segmentOverlay.addEventListener('animationend', finishAnimation);
  }
  function updateTimeSection(sectionName, timeValue) {
    const firstNumber = Math.floor(timeValue / 10) || 0;
    const secondNumber = timeValue % 10 || 0;
    const sectionElement = document.getElementById(`${idPrefix}-${sectionName}`);
    const timeSegments = sectionElement.querySelectorAll('.time-segment');

    updateTimeSegment(timeSegments[0], firstNumber, 0, sectionName);
    updateTimeSegment(timeSegments[1], secondNumber, 1, sectionName);
  }

  function getTimeRemaining(targetDateTime) {
    const nowTime = Date.now();
    const complete = nowTime >= targetDateTime;

    if (complete) {
      return {
        complete,
        seconds: 0,
        minutes: 0,
        hours: 0,
        days: 0,
      };
    }

    const secondsRemaining = Math.floor((targetDateTime - nowTime) / 1000);
    // Calculate days, hours, minutes, and seconds
    const days = Math.floor(secondsRemaining / (60 * 60 * 24)); // Number of days
    const hours = Math.floor((secondsRemaining % (60 * 60 * 24)) / (60 * 60)); // Remaining hours
    const minutes = Math.floor((secondsRemaining % (60 * 60)) / 60); // Remaining minutes
    const seconds = secondsRemaining % 60; // Remaining seconds

    return {
      complete,
      seconds,
      minutes,
      hours,
      days,
    };
  }

  function updateAllSegments() {
    const timeRemainingBits = getTimeRemaining(new Date(targetDate).getTime());

    updateTimeSection('seconds', timeRemainingBits.seconds);
    updateTimeSection('minutes', timeRemainingBits.minutes);
    updateTimeSection('hours', timeRemainingBits.hours);
    updateTimeSection('days', timeRemainingBits.days);

    return timeRemainingBits.complete;
  }

  // Use a ref to store the timer ID
  const timerRef = useRef(null);

  useEffect(() => {
    // Initialize the countdown once on mount
    updateAllSegments();

    // Set up the interval
    timerRef.current = setInterval(() => {
      const isComplete = updateAllSegments();

      if (isComplete && timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }, 1000);

    // Clean up on unmount
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [targetDate]); // Only re-run if targetDate changes

  return (
    <div className="countdown">
      <div className="time-section" id={`${idPrefix}-days`}>
        <div className="time-group">
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"> </div>
              </div>
            </div>
          </div>
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="text-brand-primary flex-center text-[25px] leading-0 font-bold">:</p>
      <div className="time-section" id={`${idPrefix}-hours`}>
        <div className="time-group">
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"></div>
              </div>
            </div>
          </div>
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="text-brand-primary flex-center text-[25px] leading-0 font-bold">:</p>
      <div className="time-section" id={`${idPrefix}-minutes`}>
        <div className="time-group">
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"></div>
              </div>
            </div>
          </div>
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="text-brand-primary flex-center text-[25px] leading-0 font-bold">:</p>
      <div className="time-section" id={`${idPrefix}-seconds`}>
        <div className="time-group">
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"></div>
              </div>
            </div>
          </div>
          <div className="time-segment">
            <div className="segment-display">
              <div className="segment-display-top"></div>
              <div className="segment-display-bottom"></div>
              <div className="segment-overlay">
                <div className="segment-overlay-top"></div>
                <div className="segment-overlay-bottom"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FlipDate;
