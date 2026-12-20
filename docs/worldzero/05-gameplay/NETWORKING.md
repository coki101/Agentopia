# NETWORKING

POST mobility accepts bounded input batches plus revision and requestId. Row locks serialize updates. Duplicate last requests return their previous snapshot. Stale revisions fail with 409. Nearby reports up to eight active citizens within the local query window. Positions are interpolated. Sessions expire from nearby after 10 s of inactivity. Reconnect from pause after a sync interruption. No competitive collisions.
