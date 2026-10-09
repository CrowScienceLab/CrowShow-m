import React from 'react';
import type { AppSettings } from '../types/settings';
import type { TransitionType } from '../types/presentation';
import { Settings, X, Moon, Sun, Monitor, RefreshCw, FileType2 } from 'lucide-react';
import { version } from '../../package.json';

interface SettingsModalProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  desktopAvailable: boolean;
  onCheckUpdates: () => void;
  onOpenPdfDefaults: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  desktopAvailable,
  onCheckUpdates,
  onOpenPdfDefaults,
  onClose,
}) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card settings-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="title-with-icon">
            <Settings size={20} className="text-accent" />
            <h3>환경 설정</h3>
          </div>
          <button className="icon-btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body settings-grid">
          {/* Theme Settings */}
          <div className="settings-row">
            <div className="settings-label-group">
              <span className="settings-label">테마 모드 (Theme)</span>
              <span className="settings-desc">UI 색상 스타일을 선택합니다</span>
            </div>
            <div className="theme-toggle-group">
              <button
                className={`theme-btn ${settings.theme === 'dark' ? 'active' : ''}`}
                onClick={() => onUpdateSettings({ theme: 'dark' })}
              >
                <Moon size={16} />
                <span>Dark</span>
              </button>
              <button
                className={`theme-btn ${settings.theme === 'light' ? 'active' : ''}`}
                onClick={() => onUpdateSettings({ theme: 'light' })}
              >
                <Sun size={16} />
                <span>Light</span>
              </button>
              <button
                className={`theme-btn ${settings.theme === 'system' ? 'active' : ''}`}
                onClick={() => onUpdateSettings({ theme: 'system' })}
              >
                <Monitor size={16} />
                <span>System</span>
              </button>
            </div>
          </div>

          {/* Transition Setting */}
          <div className="settings-row">
            <div className="settings-label-group">
              <label className="settings-label" htmlFor="stylus-only">펜만 필기 (손바닥 방지)</label>
              <span className="settings-desc">켜면 손가락은 두 손가락 제스처만 사용합니다. 펜 접촉 중 손 터치는 자동 차단합니다.</span>
            </div>
            <input id="stylus-only" type="checkbox" checked={settings.stylusOnly} onChange={e=>onUpdateSettings({stylusOnly:e.target.checked})}/>
          </div>
          <div className="settings-row">
            <div className="settings-label-group">
              <span className="settings-label">기본 슬라이드 전환 효과</span>
              <span className="settings-desc">슬라이드 변경 시 적용될 애니메이션</span>
            </div>
            <select
              className="fluent-select"
              value={settings.defaultTransition}
              onChange={(e) =>
                onUpdateSettings({ defaultTransition: e.target.value as TransitionType })
              }
            >
              <option value="none">효과 없음 (None)</option>
              <option value="fade">페이드 (Fade)</option>
              <option value="slide-left">슬라이드 왼쪽 (Slide Left)</option>
              <option value="slide-right">슬라이드 오른쪽 (Slide Right)</option>
              <option value="slide-up">슬라이드 위로 (Slide Up)</option>
              <option value="slide-down">슬라이드 아래로 (Slide Down)</option>
              <option value="zoom">줌 (Zoom)</option>
              <option value="dissolve">디졸브 (Dissolve)</option>
              <option value="chalkboard">칠판 지우개 (Chalkboard Wipe)</option>
            </select>
          </div>

          {/* Transition Duration */}
          <div className="settings-row">
            <div className="settings-label-group">
              <span className="settings-label">전환 시간 (Duration)</span>
              <span className="settings-desc">{settings.transitionDurationMs}ms</span>
            </div>
            <input
              type="range"
              min={150}
              max={1200}
              step={50}
              value={settings.transitionDurationMs}
              onChange={(e) =>
                onUpdateSettings({ transitionDurationMs: Number(e.target.value) })
              }
              className="fluent-slider"
            />
          </div>

          <div className="settings-row">
            <div className="settings-label-group">
              <span className="settings-label">펜 압력 감지</span>
              <span className="settings-desc">스타일러스 압력에 따라 선 굵기를 조절합니다</span>
            </div>
            <input
              type="checkbox"
              checked={settings.enableStylusPressure}
              onChange={(e) => onUpdateSettings({ enableStylusPressure: e.target.checked })}
            />
          </div>

          <div className="settings-row">
            <div className="settings-label-group">
              <span className="settings-label">자동 재생 간격</span>
              <span className="settings-desc">{settings.autoPlayIntervalSeconds}초마다 다음 슬라이드로 이동</span>
            </div>
            <input
              type="range"
              min={2}
              max={60}
              value={settings.autoPlayIntervalSeconds}
              onChange={(e) => onUpdateSettings({ autoPlayIntervalSeconds: Number(e.target.value) })}
              className="fluent-slider"
            />
          </div>

          <div className="settings-row">
            <div className="settings-label-group">
              <span className="settings-label">자동 재생 반복</span>
              <span className="settings-desc">마지막 슬라이드 뒤 첫 슬라이드로 돌아갑니다</span>
            </div>
            <input
              type="checkbox"
              checked={settings.autoPlayLoop}
              onChange={(e) => onUpdateSettings({ autoPlayLoop: e.target.checked })}
            />
          </div>

          <div className="settings-row settings-about-row">
            <div className="settings-label-group" style={{ width: '100%' }}>
              <span className="settings-label">CrowShow-m v{version} · Crow Science Lab</span>
              <span className="settings-desc">
                오프라인 PDF 수업을 위한 프레젠테이션 플레이어
              </span>
              <details style={{ marginTop: '10px', lineHeight: 1.7 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700 }}>빠른 사용 방법</summary>
                <div style={{ marginTop: '8px', color: 'var(--text-secondary)' }}>
                  <p>열기에서 PDF를 선택합니다. 편집·슬라이드쇼 모두 슬라이드 위 두 손가락을 벌리거나 모아 확대·축소합니다. 편집에서는 두 손가락으로 확대된 슬라이드를 이동합니다.</p>
                  <p>슬라이드쇼에서는 두 손가락을 함께 왼쪽으로 밀면 다음 페이지, 오른쪽으로 밀면 이전 페이지입니다. 확대·축소와 페이지 이동은 각각 따로 동작합니다.</p>
                  <p>PDF를 처음 열거나 발표를 시작할 때, 발표에서 이전·다음 페이지로 넘길 때 너비 맞춤과 기본 위치로 초기화합니다. 발표 하단의 도구 펼치기 버튼으로 메뉴를 엽니다. 확대·축소 버튼으로 배율을 바꾸고 배율 숫자를 누르면 정확히 100%로 돌아갑니다.</p>
                  <p>도형은 그리는 방향에 따라 좌우·상하 반전됩니다. 선택한 도형의 초록색 모서리를 끌어 회전하고, 파란색 변 가운데를 반대편 너머로 끌어 크기와 방향을 바꿉니다. 좌우·상하 반전 버튼도 사용할 수 있습니다.</p>
                  <p>펜·형광펜·텍스트·도형을 선택하면 해당 설정 메뉴가 나타납니다. 큰 색상 버튼으로 임의 색상을 선택합니다. 텍스트는 서식을 고른 뒤 슬라이드를 누르고 입력·완료합니다.</p>
                  <p>스타일러스 사용 시 펜만 필기를 켜면 손이 닿아도 필기되지 않습니다. 펜 종류가 기기에 전달되는 스타일러스를 지원합니다. 일반 정전식 펜은 손가락과 구별할 수 없습니다.</p>
                  <p>저장에서 필기 포함 PDF 또는 .crowshow 프로젝트를 내보내 보관합니다. 제작: Crow Science Lab.</p>
                </div>
              </details>
              <span className="settings-desc" style={{ marginTop: '8px' }}>
                업데이트: 현재 모바일 버전은 새 APK를 다운로드해 설치합니다. 기존 앱을 삭제하지 말고 같은 제작자 서명의 새 버전을 설치하십시오. GitHub 업로드만으로 자동 업데이트되지 않습니다. Google Play 등록 후에는 Play를 통해 업데이트할 수 있습니다.
              </span>
                <div className="project-btn-group" style={{ marginTop: '10px' }}>
                  {desktopAvailable && (
                  <button className="btn-secondary" onClick={onCheckUpdates}>
                    <RefreshCw size={16} />
                    <span>업데이트 확인</span>
                  </button>
                  )}
                  <button className="btn-secondary" onClick={onOpenPdfDefaults}>
                    <FileType2 size={16} />
                    <span>PDF 기본 앱 설정</span>
                  </button>
                </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-primary" onClick={onClose}>
            완료
          </button>
        </div>
      </div>
    </div>
  );
};
