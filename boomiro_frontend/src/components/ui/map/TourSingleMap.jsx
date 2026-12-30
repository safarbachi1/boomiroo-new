'use client'

import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet'
import ZoomControl from './ZoomControl'
import { useEffect, useState } from 'react'
import L from 'leaflet'
import { MapLocationIcon, PaperPlaneIcon } from '@/icons'
import { AnimatedPolyline } from '.'

const originIcon = L.divIcon({
  html: MapLocationIcon,
  className: '',
  iconSize: [17, 30],
  iconAnchor: [8.5, 30],
})

const destinationIcon = L.divIcon({
  html: PaperPlaneIcon,
  className: '',
  iconSize: [40, 24],
  iconAnchor: [40, 0],
})

function FitBounds({ points }) {
  const map = useMap()

  useEffect(() => {
    if (points && points.length > 0) {
      const bounds = L.latLngBounds(points.map(p => [p.lat, p.lng]))

      if (points.length === 1) {
        map.setView(bounds.getCenter(), 13)
      } else {
        map.fitBounds(bounds, { padding: [50, 50] })
      }
    }
  }, [map, points])

  return null
}

const outerBounds = [
  [50.505, -29.09],
  [52.505, 29.09],
]

// const LAYERS = {
//   normal: 'https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}',
//   satellite: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
// }
const LAYERS = {
  normal: 'https://map.141.ir/styles/bright/{z}/{x}/{y}{r}.png',
  satellite: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
}

function TourSingleMap({ origin, destinationCities = [] }) {
  const [isSatellite, setIsSatellite] = useState(false)

  const getCurvedPaths = points => {
    const paths = []

    for (let i = 0; i < points.length - 1; i++) {
      const start = points[i]
      const end = points[i + 1]

      const latlngs = []
      const offsetX = end.lng - start.lng
      const offsetY = end.lat - start.lat

      const controlX = (start.lng + end.lng) / 2
      const controlY = (start.lat + end.lat) / 2 + Math.abs(offsetX) * 0.3

      for (let t = 0; t <= 1; t += 0.01) {
        const lat = (1 - t) * (1 - t) * start.lat + 2 * (1 - t) * t * controlY + t * t * end.lat
        const lng = (1 - t) * (1 - t) * start.lng + 2 * (1 - t) * t * controlX + t * t * end.lng

        latlngs.push([lat, lng])
      }

      const last = latlngs.at(-1)
      if (last[0] !== end.lat || last[1] !== end.lng) {
        latlngs.push([end.lat, end.lng])
      }

      paths.push(latlngs)
    }

    return paths
  }

  const pathPoints = [
    origin,
    ...destinationCities
      .filter(city => city.latitude && city.longitude)
      .map(city => ({
        lat: parseFloat(city.latitude),
        lng: parseFloat(city.longitude),
      })),
  ]

  const curvedPaths = getCurvedPaths(pathPoints)

  return (
    <div className="relative h-full w-full z-0">
      <div className="h-full w-full">
        <MapContainer
          center={[origin.lat, origin.lng]}
          // zoom={10}
          // minZoom={10}
          maxZoom={18}
          bounds={outerBounds}
          zoomControl={false}
          maxBoundsViscosity={1.0}
          scrollWheelZoom={true}
          style={{
            height: '280px',
            width: '100%',
            borderRadius: '12px',
            // zIndex: '0',
          }}
        >
          <TileLayer
            key={isSatellite ? 'satellite' : 'normal'}
            attribution="Google Maps"
            url={isSatellite ? LAYERS.satellite : LAYERS.normal}
          />

          {/* Markers for origin and destinations */}
          <Marker position={[origin.lat, origin.lng]} icon={originIcon} />
          {destinationCities.map((city, index) => {
            if (!city.latitude || !city.longitude) return null

            const isLast = index === destinationCities.length - 1

            return (
              <Marker
                key={index}
                position={[parseFloat(city.latitude), parseFloat(city.longitude)]}
                icon={isLast ? destinationIcon : originIcon}
              />
            )
          })}

          {/* dash line for route */}
          {curvedPaths.map((path, index) => (
            <AnimatedPolyline
              key={index}
              positions={path}
              pathOptions={{
                color: '#159D9B',
                weight: 2,
                opacity: 0.9,
                dashArray: '6, 6',
                pointerEvents: 'none',
              }}
              speed={0.4}
            />
          ))}
          <FitBounds points={pathPoints} />

          <ZoomControl
            without="search-in-bounds"
            setIsSatellite={setIsSatellite}
            isSatellite={isSatellite}
          />
        </MapContainer>
      </div>
    </div>
  )
}

export default TourSingleMap
