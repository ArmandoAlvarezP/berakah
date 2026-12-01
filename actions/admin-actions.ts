'use server';

import { prisma } from "@/app/lib/prisma";
import { revalidatePath } from "next/cache";
import { getAlumnos } from "./get-alumnos";

// Agregar Alumno

export const agregarAlumno = async( nombre:string, curp:string, tipo:string, fechaEmision?: Date, especialidad?: string, emisora?: string, autorizada?: string, folio?: string ) => {


    if ( !fechaEmision && !especialidad && !emisora && !autorizada && !folio ) {

        try {
            
            await prisma.alumno.create({
                data: {
                    nombre,
                    curp: curp.toUpperCase(),
                }
            })

        revalidatePath('/admin/dashboard');

        return {
            ok: true,
            message: 'Alumno Agregado Correctamente'
        }

        } catch (error: unknown) {
            if( error instanceof Error ) {
                console.log(error.message);
                if( error.message.includes('curp') ) {
                    return {
                        ok: false,
                        message: 'Esa CURP ya está registrada'
                    } } else {
                    return {
                        ok: false,
                        message: 'Error agregando Alumno'
                    }
                }
            }
            
        }

    } else if (fechaEmision && especialidad && emisora && autorizada && folio) {

        try {
            
            await prisma.alumno.create({
                data: {
                    nombre,
                    curp: curp.toUpperCase(),
                    certificaciones: {
                        create: [
                            {
                                tipo,
                                fechaEmision: new Date(fechaEmision).toISOString(),
                                especialidad,
                                emisora,
                                autorizada,
                                folio
                            }
                    ]
                    }
                }
            })

        revalidatePath('/admin/dashboard');

        return {
            ok: true,
            message: 'Alumno Agregado Correctamente'
        }

        } catch (error: unknown) {
            if( error instanceof Error ) {
                console.log(error.message);
                if( error.message.includes('curp') ) {
                    return {
                        ok: false,
                        message: 'Esa CURP ya está registrada'
                    } } else if ( error.message.includes('folio') ){
                        return {
                            ok: false,
                            message: 'Ese Folio ya está registrado'
                        }
                    } else {
                    return {
                        ok: false,
                        message: 'Error agregando Alumno'
                    }
                }
            }
            
        }
    }

    return {
        ok: false,
        message: 'Completa los datos de la certificación'
    }
}

// Agregar Certificación 

export const agregarCertificacion = async(id:number, tipo:string, fechaEmision:Date, especialidad:string, emisora:string, autorizada: string, folio:string ) => {

    try {
        
        await prisma.certificacion.create({
            data: {
                tipo,
                fechaEmision: new Date(fechaEmision).toISOString(),
                especialidad,
                emisora,
                autorizada,
                folio,
                alumnoId: id
            }
        }) 

        revalidatePath('/admin/dashboard');

        return {
            ok: true,
            message: 'Certificación agregada'
        }

    } catch (error: unknown) {
        if( error instanceof Error ) {
            // console.log(error.message);
            if ( error.message.includes('folio') ){
                    return {
                        ok: false,
                        message: 'Ese Folio ya está registrado'
                    }
                } else {
                return {
                    ok: false,
                    message: 'Error agregando Certificación'
                }
            }
        }
        
    }
}

// Editar Alumno

export const editarAlumno = async(id:number, nombre: string, curp: string) => {

    try {
        
        await prisma.alumno.upsert({
            where: {
                id
            },
            update: {
                nombre,
                curp: curp.toUpperCase()
            }, 
            create: {
                nombre, 
                curp: curp.toUpperCase()
            }
        })

        revalidatePath('/admin/dashboard');

        return {
            ok: true,
            message: 'Cambios guardados'
        }

    } catch (error: unknown) {
        if( error instanceof Error ) {
            // console.log(error.message);
            if ( error.message.includes('curp') ){
                    return {
                        ok: false,
                        message: 'Esa Curp ya está registrada'
                    }
                } else {
                return {
                    ok: false,
                    message: 'Error Guardando los cambios'
                }
            }
        }
        
    }
}

// Eliminar Certificación 

export const borrarCertificacion = async ( id: string ) => {

    try {
        
        await prisma.certificacion.delete({
            where: {
                id
            }
        })

        revalidatePath('/admin/dashboard');

        return {
            ok: true,
            message: 'Certificación eliminada'
        }

    } catch (error) {
        console.log(error);
        throw new Error('Error al eliminar Certificación');
    }

}

// Eliminar Alumno 

export const borrarAlumno = async ( id: number ) => {

    try {
        
        await prisma.alumno.delete({
            where: {
                id
            }
        })

        revalidatePath('/admin/dashboard');

        return {
            ok: true,
            message: 'Alumno eliminado'
        }

    } catch (error) {
        console.log(error);
        throw new Error('Error al eliminar Alumno');
    }

}

export const buscarAlumnoPorCurp = async ( busqueda: string ) => {

    try {   
        if( busqueda === '' ) {
            const alumnos = await getAlumnos();
            return alumnos;
        }

        const alumno = await prisma.alumno.findMany({
            where: { 
                OR: [ { curp: {contains: busqueda, mode: "insensitive"} }, { nombre: { contains: busqueda , mode: "insensitive"} } ]
            }
        })

        //console.log( alumno );
        //revalidatePath( '/admin/dashboard' );

        if( alumno !== null ) {
            return alumno
        }
    
    } catch (error) {
        console.log(error)
        throw new Error('Error de busqueda');
    }

}