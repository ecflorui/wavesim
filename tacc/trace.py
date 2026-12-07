from pathlib import Path
s=Path('src/hybrid_solver.cpp').read_text()
s='''#if __has_include(<nvtx3/nvToolsExt.h>)
#include <nvtx3/nvToolsExt.h>
#else
#include <nvToolsExt.h>
#endif
'''+s
for call,label in [('hi_->step_begin();','GPU submission'),('lo_->step_begin();','CPU stencil'),('hi_->step_end();','GPU wait'),('lo_->get_layer(split_, buf_lo_.data());','CPU boundary'),('hi_->get_layer(split_ + 1, buf_hi_.data());','D2H plane'),('hi_->set_ghost(split_, buf_lo_.data());','H2D plane'),('lo_->set_ghost(split_ + 1, buf_hi_.data());','CPU ghost')]:
    assert call in s
    s=s.replace(call,'nvtxRangePushA("'+label+'"); '+call+' nvtxRangePop();',1)
Path('out/trace.cpp').write_text(s)
