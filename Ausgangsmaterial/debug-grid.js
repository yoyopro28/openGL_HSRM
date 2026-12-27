// Gemeinsame Szenenachsen und ein Raster in der XZ-Ebene mit Schrittweite 1.
function createDebugGrid(gl, program, checkbox) {
    const data = [];
    const grid = [0.72, 0.75, 0.83];
    const xAxis = [0.85, 0.12, 0.15];
    const yAxis = [0.04, 0.53, 0.22];
    const zAxis = [0.12, 0.30, 0.90];

    function line(start, end, color) {
        data.push(...start, ...color, ...end, ...color);
    }

    for (let i = -8; i <= 8; i++) {
        if (i === 0) continue;
        line([i, 0, -8], [i, 0, 8], grid);
        line([-8, 0, i], [8, 0, i], grid);
    }

    // Die Pfeile markieren die positive Richtung jeder Achse.
    line([-8, 0, 0], [8, 0, 0], xAxis);
    line([0, -4, 0], [0, 8.6, 0], yAxis);
    line([0, 0, -8], [0, 0, 8], zAxis);
    for (const side of [-0.16, 0.16]) {
        line([8, 0, 0], [7.6, side, 0], xAxis);
        line([0, 8.6, 0], [0, 8.2, side], yAxis);
        line([0, 0, 8], [0, side, 7.6], zAxis);
    }

    // Pro Eckpunkt stehen XYZ und RGB direkt hintereinander im selben Buffer.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "vPosition");
    const color = gl.getAttribLocation(program, "vColor");
    const normal = gl.getAttribLocation(program, "vNormal");
    const lighting = gl.getUniformLocation(program, "lighting");
    const modelMatrix = gl.getUniformLocation(program, "modelMatrix");
    const stride = 6 * Float32Array.BYTES_PER_ELEMENT;
    const vertexCount = data.length / 6;

    // Danach setzt drawCube() die Attribute und die Szene die Beleuchtung neu.
    return function drawGrid(sceneRotation) {
        if (!checkbox.checked) return;

        gl.uniform1i(lighting, false);
        gl.uniformMatrix4fv(modelMatrix, false, flatten(sceneRotation));
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.disableVertexAttribArray(normal);
        gl.vertexAttribPointer(position, 3, gl.FLOAT, false, stride, 0);
        gl.vertexAttribPointer(color, 3, gl.FLOAT, false, stride, stride / 2);
        gl.enableVertexAttribArray(position);
        gl.enableVertexAttribArray(color);
        gl.drawArrays(gl.LINES, 0, vertexCount);
    };
}
