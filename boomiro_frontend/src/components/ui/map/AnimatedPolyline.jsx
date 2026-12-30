'use client';
import { Polyline } from 'react-leaflet';
import { useState, useEffect, useRef } from 'react';

function AnimatedPolyline({ positions, pathOptions, speed = 1 }) {
  const [offset, setOffset] = useState(0);
  const animationFrameRef = useRef();

  useEffect(() => {
    const animate = () => {
      setOffset(prevOffset => prevOffset - speed);
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [speed]);

  return <Polyline positions={positions} pathOptions={{ ...pathOptions, dashOffset: offset }} />;
}

export default AnimatedPolyline;
