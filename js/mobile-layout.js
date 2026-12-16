const stage = document.querySelector('#projects .project-stage');
const dock = stage.querySelector('.preview-dock');
const mobile = matchMedia('(max-width: 740px)');
const viewport = window.visualViewport;

const styles = document.createElement('style');
styles.textContent = `
.section > h2, .section > .section-heading {
  margin: 0 0 22px;
  padding: 0;
  text-align: left;
}
.section > .section-heading h2 {
  margin: 0;
}
.section > .project-stage {
  margin-top: 0;
}

@media(max-width:740px) {
  .section > h2,
  .section > .section-heading,
  .section > .stack {
    width:100%;
    max-width:430px;
    margin-inline:auto;
  }

  #projects .project-stage {
    position:relative;
    display:block;
    padding-top:var(--space,0px);
  }

  #projects .preview-dock {
    position:absolute;
    top:0;
    left:0;
    right:0;
    margin:auto;
    max-width:370px;
    background:none;
    padding:9px 0;
    transform:translate3d(0,var(--shift,0px),0);
  }

  #projects .project-row {
    scroll-margin-top:var(--clearance,245px);
  }
}
`;

document.head.append(styles);

let frame;

function positionCard() {
  frame = 0;
  if (!mobile.matches) return;

  const rect = stage.getBoundingClientRect();
  const height = dock.offsetHeight;
  const screen = viewport?.height || innerHeight;

  const top = Math.max(8,(screen-height)/2)
            + (viewport?.offsetTop || 0);

  const shift = Math.max(
    0,
    Math.min(rect.height-height,top-rect.top)
  );

  dock.style.setProperty('--shift',shift+'px');
  stage.style.setProperty('--clearance',top+height+6+'px');
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(positionCard);
}

function measure() {
  stage.style.setProperty('--space',dock.offsetHeight+'px');
  schedule();
}

new ResizeObserver(measure).observe(dock);

window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',measure);
viewport?.addEventListener('resize',schedule);
viewport?.addEventListener('scroll',schedule);

measure();
