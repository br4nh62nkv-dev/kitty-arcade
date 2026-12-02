"""Integration check: a timed-out suite must not leave its browser-like child running."""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from run_tests import run_suite

assert run_suite([sys.executable, '-c', 'pass'], 5) == 0
assert run_suite([sys.executable, '-c', 'raise SystemExit(7)'], 5) == 7
if os.name == 'posix':
    with tempfile.TemporaryDirectory(prefix='kitty-runner-') as directory:
        record = Path(directory) / 'child.pid'
        source = ('import subprocess,sys,time;from pathlib import Path;'
                  'child=subprocess.Popen([sys.executable,"-c","import time;time.sleep(60)"],start_new_session=True);'
                  'Path(sys.argv[1]).write_text(str(child.pid));time.sleep(60)')
        try:
            run_suite([sys.executable, '-c', source, str(record)], 2)
        except subprocess.TimeoutExpired:
            pass
        else:
            raise AssertionError('Scenario must time out')
        assert record.exists(), 'The child must really have started'
        status = subprocess.run(['ps', '-p', record.read_text(), '-o', 'stat='], capture_output=True, text=True).stdout.strip()
        assert not status or status.startswith('Z'), 'The descendant is still running: ' + status
    print('4 runner checks passed: success, failure, timeout and descendant cleanup')
else:
    print('2 runner exit checks passed; POSIX descendant cleanup is not available here')
