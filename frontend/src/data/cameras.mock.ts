import type { Camera } from "@/types/domain";

/** Câmeras FICTÍCIAS (inventário e posição de CFTV não são públicos por segurança). */
export const camerasMock: Camera[] = [
  { id: "c01", code: "Câm 01", name: "Portaria Norte · entrada", areaId: "a_pan", direction: "entrada", status: "online", fps: 25, streamUrl: "rtsp://10.20.0.11:554/stream1", qrReaderId: "qr-pan-01", threshold: 90 },
  { id: "c02", code: "Câm 02", name: "Portaria Norte · saída", areaId: "a_pan", direction: "saida", status: "online", fps: 25, streamUrl: "rtsp://10.20.0.12:554/stream1", qrReaderId: "qr-pan-02", threshold: 90 },
  { id: "c03", code: "Câm 03", name: "Portaria Sul · entrada", areaId: "a_pas", direction: "entrada", status: "offline", fps: 0, streamUrl: "rtsp://10.20.0.13:554/stream1", qrReaderId: "qr-pas-01", threshold: 90 },
  { id: "c05", code: "Câm 05", name: "Tegram · acesso", areaId: "a_tegram", direction: "entrada", status: "online", fps: 24, streamUrl: "rtsp://10.20.1.5:554/stream1", qrReaderId: "qr-tegram-01", threshold: 88 },
  { id: "c07", code: "Câm 07", name: "Berço 102 · acesso", areaId: "a_b102", direction: "entrada", status: "online", fps: 25, streamUrl: "rtsp://10.20.2.7:554/stream1", qrReaderId: "qr-b102-01", threshold: 92 },
  { id: "c08", code: "Câm 08", name: "Berço 102 · cais", areaId: "a_b102", direction: "saida", status: "online", fps: 25, streamUrl: "rtsp://10.20.2.8:554/stream1", qrReaderId: null, threshold: 92 },
  { id: "c12", code: "Câm 12", name: "TPSL · acesso", areaId: "a_tpsl", direction: "entrada", status: "online", fps: 24, streamUrl: "rtsp://10.20.1.12:554/stream1", qrReaderId: "qr-tpsl-01", threshold: 88 },
  { id: "c14", code: "Câm 14", name: "IQI16 · acesso", areaId: "a_iqi16", direction: "entrada", status: "online", fps: 24, streamUrl: "rtsp://10.20.1.14:554/stream1", qrReaderId: "qr-iqi16-01", threshold: 88 },
  { id: "c15", code: "Câm 15", name: "Berço 105 · descarga ferroviária", areaId: "a_b105", direction: "entrada", status: "online", fps: 20, streamUrl: "rtsp://10.20.3.15:554/stream1", qrReaderId: "qr-b105-01", threshold: 90 },
  { id: "c18", code: "Câm 18", name: "Berço 103 · acesso", areaId: "a_b103", direction: "entrada", status: "online", fps: 25, streamUrl: "rtsp://10.20.2.18:554/stream1", qrReaderId: "qr-b103-01", threshold: 92 },
  { id: "c21", code: "Câm 21", name: "Berço 101 · acesso", areaId: "a_b101", direction: "entrada", status: "online", fps: 25, streamUrl: "rtsp://10.20.2.21:554/stream1", qrReaderId: "qr-b101-01", threshold: 92 },
  { id: "c25", code: "Câm 25", name: "Granéis líquidos · portão", areaId: "a_liq", direction: "entrada", status: "online", fps: 15, streamUrl: "rtsp://10.20.4.25:554/stream1", qrReaderId: "qr-liq-01", threshold: 95 },
  { id: "c27", code: "Câm 27", name: "Berço 106 · píer", areaId: "a_b106", direction: "entrada", status: "online", fps: 25, streamUrl: "rtsp://10.20.2.27:554/stream1", qrReaderId: "qr-b106-01", threshold: 95 },
  { id: "c30", code: "Câm 30", name: "Administração EMAP · hall", areaId: "a_adm", direction: "entrada", status: "online", fps: 20, streamUrl: "rtsp://10.20.5.30:554/stream1", qrReaderId: "qr-adm-01", threshold: 85 },
  { id: "c33", code: "Câm 33", name: "Berço 99 · acesso", areaId: "a_b99", direction: "entrada", status: "online", fps: 25, streamUrl: "rtsp://10.20.2.33:554/stream1", qrReaderId: "qr-b99-01", threshold: 92 },
];
