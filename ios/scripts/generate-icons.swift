#!/usr/bin/env swift
import AppKit
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

/// Renders Kitty Arcade brand artwork into an opaque App Store icon and a launch image.

let args = CommandLine.arguments
guard args.count >= 4 else {
    fputs("Usage: generate-icons.swift <source-image> <app-icon-png> <launch-png>\n", stderr)
    exit(1)
}

let sourcePath = args[1]
let iconPath = args[2]
let launchPath = args[3]

guard let source = NSImage(contentsOfFile: sourcePath) else {
    fputs("Could not load brand artwork at \(sourcePath)\n", stderr)
    exit(1)
}

func writeOpaquePNG(from image: NSImage, size: Int, to path: String) throws {
    let colorSpace = CGColorSpaceCreateDeviceRGB()
    guard let context = CGContext(
        data: nil,
        width: size,
        height: size,
        bitsPerComponent: 8,
        bytesPerRow: size * 4,
        space: colorSpace,
        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
    ) else {
        throw NSError(domain: "KittyArcadeIcons", code: 1, userInfo: [NSLocalizedDescriptionKey: "Could not create bitmap"])
    }

    context.setFillColor(CGColor(red: 121.0 / 255.0, green: 80.0 / 255.0, blue: 227.0 / 255.0, alpha: 1))
    context.fill(CGRect(x: 0, y: 0, width: size, height: size))

    var proposed = CGRect(x: 0, y: 0, width: size, height: size)
    guard let cgImage = image.cgImage(forProposedRect: &proposed, context: nil, hints: nil) else {
        throw NSError(domain: "KittyArcadeIcons", code: 2, userInfo: [NSLocalizedDescriptionKey: "Could not rasterize artwork"])
    }
    context.interpolationQuality = .high
    context.draw(cgImage, in: CGRect(x: 0, y: 0, width: size, height: size))

    guard let output = context.makeImage() else {
        throw NSError(domain: "KittyArcadeIcons", code: 3, userInfo: [NSLocalizedDescriptionKey: "Could not create output image"])
    }

    let url = URL(fileURLWithPath: path) as CFURL
    guard let destination = CGImageDestinationCreateWithURL(url, UTType.png.identifier as CFString, 1, nil) else {
        throw NSError(domain: "KittyArcadeIcons", code: 4, userInfo: [NSLocalizedDescriptionKey: "Could not create PNG destination"])
    }
    CGImageDestinationAddImage(destination, output, nil)
    guard CGImageDestinationFinalize(destination) else {
        throw NSError(domain: "KittyArcadeIcons", code: 5, userInfo: [NSLocalizedDescriptionKey: "Could not write PNG"])
    }
}

try writeOpaquePNG(from: source, size: 1024, to: iconPath)
try writeOpaquePNG(from: source, size: 256, to: launchPath)
print("Wrote \(iconPath) and \(launchPath)")
