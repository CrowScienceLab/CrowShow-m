import { X, FileType2 } from 'lucide-react';

export function PdfDefaultGuide({ onClose }: { onClose: () => void }) {
  return <div className="modal-backdrop pdf-guide-backdrop" onClick={onClose}>
    <div className="modal-card pdf-default-guide" role="dialog" aria-modal="true" aria-labelledby="pdf-default-title" onClick={event => event.stopPropagation()}>
      <div className="modal-header">
        <div className="title-with-icon"><FileType2 size={20} /><h3 id="pdf-default-title">PDF 기본 앱으로 사용하기</h3></div>
        <button className="icon-btn-sm" aria-label="안내 닫기" onClick={onClose}><X size={18} /></button>
      </div>
      <div className="modal-body">
        <p>설치 후 파일 앱에서 PDF를 눌렀을 때 CrowShow-m으로 바로 열도록 설정할 수 있습니다.</p>
        <ol>
          <li>휴대폰의 <strong>내 파일 또는 Files</strong> 앱에서 PDF 파일을 누릅니다.</li>
          <li><strong>연결 프로그램 / 다른 앱으로 열기</strong>에서 <strong>CrowShow-m</strong>을 선택합니다.</li>
          <li>Android에서 <strong>항상</strong>을 선택하면 PDF 기본 앱으로 기억합니다.</li>
        </ol>
        <p>이미 다른 앱으로 바로 열린다면 <strong>설정 → 앱 → 현재 PDF를 여는 앱 → 기본으로 열기(기본으로 설정) → 기본 설정 삭제</strong> 후 PDF를 다시 여세요. 파일이나 앱 데이터는 삭제할 필요가 없습니다.</p>
        <p>기기와 파일 앱에 따라 메뉴 이름이 다릅니다. 자체 PDF 미리보기만 뜨면 파일의 ⋮ 메뉴에서 <strong>다른 앱으로 열기</strong>를 찾으세요. ‘항상’이 없으면 해당 파일 앱의 기본 연결 설정을 확인하거나 매번 CrowShow-m을 선택합니다.</p>
        <p>기본 앱 지정 없이도 <strong>공유 → CrowShow-m</strong>으로 PDF를 열 수 있습니다. 앱이 기본 프로그램을 강제로 바꾸지는 않습니다.</p>
        {window.CrowShowAndroid && <button className="btn-secondary" onClick={() => window.CrowShowAndroid?.openAppSettings()}>Android 앱 설정 열기</button>}
      </div>
      <div className="modal-footer"><button className="btn-primary" onClick={onClose}>확인</button></div>
    </div>
  </div>;
}
