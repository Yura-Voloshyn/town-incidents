import {
  AfterViewInit,
  Component,
  ChangeDetectionStrategy,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Incident } from '../../models/incident';
import * as L from 'leaflet';

@Component({
  selector: 'incidents-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './incidents-map.component.html',
  styleUrl: './incidents-map.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class IncidentsMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() incidents: readonly Incident[] = [];

  private map?: L.Map;
  private markersLayer?: L.LayerGroup;
  private markerMap = new Map<number, L.Marker>();

  ngAfterViewInit(): void {
    this.initializeMap();
    this.renderMarkers();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['incidents'] && this.map && this.markersLayer) {
      this.renderMarkers();
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
    this.markerMap.clear();
  }

  private initializeMap(): void {
    const mapElement = document.getElementById('incidents-map');
    if (!mapElement) return;

    this.map = L.map('incidents-map', { center: [50.45, 30.523], zoom: 12 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);
    this.markersLayer = L.layerGroup().addTo(this.map);
  }

  private renderMarkers(): void {
    if (!this.map || !this.markersLayer) return;

    for (const [id] of this.markerMap) {
      if (!this.incidents.some((i) => i.id === id)) {
        const marker = this.markerMap.get(id);
        if (marker) {
          this.markersLayer.removeLayer(marker);
        }
        this.markerMap.delete(id);
      }
    }

    if (!this.incidents?.length) return;

    const bounds = L.latLngBounds([]);

    for (const incident of this.incidents) {
      if (!this.isValidLocation(incident)) continue;

      let marker = this.markerMap.get(incident.id);
      if (!marker) {
        marker = L.marker([incident.location.lat, incident.location.lng]);
        marker.addTo(this.markersLayer);
        this.markerMap.set(incident.id, marker);
      }

      const popupContent = `<div><strong>${this.escapeHtml(
        incident.title
      )}</strong><br/>${this.escapeHtml(
        incident.category
      )} · Sev ${incident.severity}<br/>${incident.parsedDate.toLocaleString()}</div>`;
      marker.bindPopup(popupContent);
      bounds.extend([incident.location.lat, incident.location.lng]);
    }

    if (bounds.isValid()) {
      this.map.fitBounds(bounds.pad(0.2));
    }
  }

  private isValidLocation(incident: Incident): boolean {
    const { lat, lng } = incident.location;
    return (
      isFinite(lat) &&
      isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
